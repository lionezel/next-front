import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { sendAppointmentInvitationEmail } from "@/src/services/email/appointmentEmailService";
import { createMicrosoftTeamsMeeting } from "@/src/services/microsoft/teamsService";

export const dynamic = "force-dynamic";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

function jsonWithCors(data: any, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: corsHeaders,
  });
}

// Helper to construct ISO strings with Colombia offset (UTC-5)
function buildDateTimeISO(dateStr: string, timeStr: string, durationMinutes = 45) {
  const match = timeStr.trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  let hours = 9;
  let minutes = 0;
  if (match) {
    hours = parseInt(match[1], 10);
    minutes = parseInt(match[2], 10);
    const meridiem = match[3]?.toUpperCase();
    if (meridiem === "PM" && hours < 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
  }

  const parts = dateStr.split("-").map(Number);
  const year = parts[0] || new Date().getFullYear();
  const month = parts[1] || 1;
  const day = parts[2] || 1;

  const pad = (n: number) => String(n).padStart(2, "0");
  const startISO = `${year}-${pad(month)}-${pad(day)}T${pad(hours)}:${pad(minutes)}:00-05:00`;

  // Calculate end time
  const totalMinutes = hours * 60 + minutes + durationMinutes;
  const endHours = Math.floor(totalMinutes / 60) % 24;
  const endMinutes = totalMinutes % 60;
  const endISO = `${year}-${pad(month)}-${pad(day)}T${pad(endHours)}:${pad(endMinutes)}:00-05:00`;

  return { startISO, endISO };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientName, email, phone, serviceName, date, timeSlot, notes, meetUrl, code, additionalEmails } = body;

    if (!clientName || !email || !date || !timeSlot) {
      return jsonWithCors(
        { error: "Faltan campos obligatorios (clientName, email, date, timeSlot)" },
        400
      );
    }

    const appointmentCode = code || `CITA-${Date.now().toString().slice(-4)}`;

    // 1. PRIORIDAD: Intentar crear la reunión en Microsoft 365 / Microsoft Teams
    const hasMicrosoftCredentials = Boolean(
      process.env.MICROSOFT_TENANT_ID &&
      process.env.MICROSOFT_CLIENT_ID &&
      process.env.MICROSOFT_CLIENT_SECRET
    );

    if (hasMicrosoftCredentials) {
      console.log(`[Teams API] Creando reunión oficial en Microsoft Teams para ${clientName} (${email})...`);
      const teamsResult = await createMicrosoftTeamsMeeting({
        clientName,
        clientEmail: email,
        clientPhone: phone,
        serviceName,
        date,
        timeSlot,
        durationMinutes: 45,
        notes,
        code: appointmentCode,
        additionalEmails,
      });

      if (teamsResult.success && teamsResult.teamsJoinUrl) {
        console.log(`[Teams API] ✅ Reunión en Teams creada exitosamente: ${teamsResult.teamsJoinUrl}`);

        // Enviar correo de cortesía adicional con plantilla institucional
        const emailResult = await sendAppointmentInvitationEmail({
          clientName,
          email: email.trim(),
          serviceName,
          date,
          timeSlot,
          meetUrl: teamsResult.teamsJoinUrl,
          code: appointmentCode,
          notes,
          additionalEmails,
        });

        return jsonWithCors({
          success: true,
          configured: true,
          provider: "teams",
          eventId: teamsResult.eventId,
          meetUrl: teamsResult.teamsJoinUrl,
          teamsJoinUrl: teamsResult.teamsJoinUrl,
          webLink: teamsResult.webLink,
          emailSent: emailResult.success,
        });
      } else {
        console.warn("[Teams API] Advertencia al crear en Teams, evaluando fallback:", teamsResult.error);
      }
    }

    // 2. FALLBACK SECUNDARIO: Google Calendar (si está configurado)
    const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
    const calendarId = process.env.GOOGLE_CALENDAR_ID;

    if (serviceAccountEmail && privateKey && calendarId) {
      const { startISO, endISO } = buildDateTimeISO(date, timeSlot, 45);

      const auth = new google.auth.GoogleAuth({
        credentials: {
          client_email: serviceAccountEmail,
          private_key: privateKey,
        },
        scopes: [
          "https://www.googleapis.com/auth/calendar",
          "https://www.googleapis.com/auth/calendar.events",
        ],
      });

      const calendar = google.calendar({ version: "v3", auth });
      const defaultOfficialMeetUrl = process.env.NEXT_PUBLIC_DEFAULT_MEET_URL || "https://meet.google.com/dts-uwgw-akw";
      const effectiveMeetUrl = meetUrl || defaultOfficialMeetUrl;

      const event = {
        summary: `Asesoría VIP: ${serviceName} - ${clientName}`,
        location: effectiveMeetUrl,
        description:
          `Reunión de asesoría personalizada con ${clientName}.\n\n` +
          `• Enlace: ${effectiveMeetUrl}\n` +
          `• Servicio: ${serviceName}\n` +
          `• Cliente: ${clientName}\n` +
          `• Teléfono: ${phone || "No especificado"}\n` +
          `• Correo: ${email}\n` +
          `• Dudas / Notas: ${notes || "Ninguna"}\n\n` +
          `Generado automáticamente desde la plataforma.`,
        start: {
          dateTime: startISO,
          timeZone: "America/Bogota",
        },
        end: {
          dateTime: endISO,
          timeZone: "America/Bogota",
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: "email", minutes: 24 * 60 },
            { method: "email", minutes: 60 },
            { method: "popup", minutes: 15 },
          ],
        },
      };

      const response = await calendar.events.insert({
        calendarId: calendarId,
        requestBody: event,
      });

      const emailResult = await sendAppointmentInvitationEmail({
        clientName,
        email: email.trim(),
        serviceName,
        date,
        timeSlot,
        meetUrl: effectiveMeetUrl,
        code: appointmentCode,
        notes,
      });

      return jsonWithCors({
        success: true,
        configured: true,
        provider: "google",
        eventId: response.data.id,
        meetUrl: effectiveMeetUrl,
        htmlLink: response.data.htmlLink,
        emailSent: emailResult.success,
      });
    }

    // 3. FALLBACK GENERAL (si ningún proveedor externo está configurado)
    const fallbackUrl = `https://teams.microsoft.com/l/meetup-join/next-group-${appointmentCode.toLowerCase()}`;
    await sendAppointmentInvitationEmail({
      clientName,
      email: email.trim(),
      serviceName,
      date,
      timeSlot,
      meetUrl: fallbackUrl,
      code: appointmentCode,
      notes,
    });

    return jsonWithCors({
      success: true,
      configured: false,
      provider: "teams-direct",
      meetUrl: fallbackUrl,
      teamsJoinUrl: fallbackUrl,
    });
  } catch (error: any) {
    console.error("[Citas API Error]:", error);
    return jsonWithCors(
      {
        success: false,
        error: error?.message || "Error al procesar la cita",
      },
      500
    );
  }
}
