import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { sendAppointmentCancellationEmail } from "@/src/services/email/appointmentEmailService";
import { cancelMicrosoftTeamsMeeting } from "@/src/services/microsoft/teamsService";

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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      appointmentId,
      calendarEventId,
      code,
      clientName,
      email,
      serviceName,
      date,
      timeSlot,
      reason,
    } = body;

    let calendarDeleted = false;

    // 1. Intentar cancelar en Microsoft Teams / Outlook Calendar
    if (calendarEventId) {
      try {
        const teamsCancelled = await cancelMicrosoftTeamsMeeting(calendarEventId);
        if (teamsCancelled) {
          calendarDeleted = true;
          console.log(`[Teams / Outlook] Evento ${calendarEventId} cancelado exitosamente.`);
        }
      } catch (teamsErr) {
        console.warn("[Teams Cancel Error]:", teamsErr);
      }
    }

    // 2. Eliminar evento de Google Calendar si no era de Teams
    const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
    const calendarId = process.env.GOOGLE_CALENDAR_ID;

    if (!calendarDeleted && serviceAccountEmail && privateKey && calendarId) {
      try {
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

        if (calendarEventId) {
          try {
            await calendar.events.delete({
              calendarId,
              eventId: calendarEventId,
            });
            calendarDeleted = true;
          } catch (delErr: any) {
            console.warn(`[Google Calendar] No se pudo borrar por ID directo:`, delErr?.message);
          }
        }

        if (!calendarDeleted && (code || clientName)) {
          const searchQuery = code || clientName;
          const searchParams: any = {
            calendarId,
            q: searchQuery,
          };
          if (date) {
            searchParams.timeMin = `${date}T00:00:00-05:00`;
            searchParams.timeMax = `${date}T23:59:59-05:00`;
          }

          const searchRes = await calendar.events.list(searchParams);
          if (searchRes.data.items && searchRes.data.items.length > 0) {
            for (const item of searchRes.data.items) {
              if (item.id) {
                try {
                  await calendar.events.delete({
                    calendarId,
                    eventId: item.id,
                  });
                  calendarDeleted = true;
                } catch (subErr) {
                  console.warn("[Google Calendar] Error borrando evento:", subErr);
                }
              }
            }
          }
        }
      } catch (calErr: any) {
        console.error("[Google Calendar Deletion Error]:", calErr);
      }
    }

    // 3. Enviar correo de notificación de cancelación al cliente
    let emailSent = false;
    if (email && date && timeSlot) {
      try {
        const emailRes = await sendAppointmentCancellationEmail({
          clientName: clientName || "Cliente",
          email: email.trim(),
          serviceName: serviceName || "Asesoría",
          date,
          timeSlot,
          code: code || "CITA",
          reason,
        });
        emailSent = emailRes.success;
      } catch (mailErr) {
        console.warn("[Cancellation Email Error]:", mailErr);
      }
    }

    return jsonWithCors({
      success: true,
      calendarDeleted,
      emailSent,
      message: "Cita procesada para cancelación en calendario institucional.",
    });
  } catch (error: any) {
    console.error("[Cancel Event Route Error]:", error);
    return jsonWithCors(
      { success: false, error: error?.message || "Error al cancelar cita" },
      500
    );
  }
}
