/**
 * Servicio de Integración con Microsoft 365, Microsoft Teams y Outlook Calendar
 * Next Connection Group
 */

export interface CreateTeamsMeetingParams {
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  serviceName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // "10:00 AM" or "02:30 PM"
  durationMinutes?: number;
  notes?: string;
  code?: string;
  additionalEmails?: string[];
}

export interface TeamsMeetingResponse {
  success: boolean;
  configured: boolean;
  provider: "teams" | "fallback";
  eventId?: string;
  teamsJoinUrl?: string;
  webLink?: string;
  message?: string;
  error?: string;
}

// Convert date and timeSlot to local ISO string (Colombia UTC-5)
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
  const startISO = `${year}-${pad(month)}-${pad(day)}T${pad(hours)}:${pad(minutes)}:00`;

  // Calculate end time
  const totalMinutes = hours * 60 + minutes + durationMinutes;
  const endHours = Math.floor(totalMinutes / 60) % 24;
  const endMinutes = totalMinutes % 60;
  const endISO = `${year}-${pad(month)}-${pad(day)}T${pad(endHours)}:${pad(endMinutes)}:00`;

  return { startISO, endISO };
}

/**
 * Obtiene un token de acceso OAuth 2.0 desde Azure Entra ID para Microsoft Graph
 */
async function getMicrosoftGraphToken(
  tenantId: string,
  clientId: string,
  clientSecret: string
): Promise<string> {
  const postData = new URLSearchParams({
    client_id: clientId,
    scope: "https://graph.microsoft.com/.default",
    client_secret: clientSecret,
    grant_type: "client_credentials",
  }).toString();

  const res = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: postData,
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Error autenticando con Microsoft: ${res.status} ${errorText}`);
  }

  const data = await res.json();
  return data.access_token;
}

/**
 * Crea una reunión en vivo en Microsoft Teams y la agenda en el buzón corporativo de Outlook
 */
export async function createMicrosoftTeamsMeeting(
  params: CreateTeamsMeetingParams
): Promise<TeamsMeetingResponse> {
  const tenantId = process.env.MICROSOFT_TENANT_ID;
  const clientId = process.env.MICROSOFT_CLIENT_ID;
  const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
  const organizerEmail = process.env.MICROSOFT_ORGANIZER_EMAIL || "ceo@nextconnectiongroup.com";

  if (!tenantId || !clientId || !clientSecret) {
    console.warn("[Microsoft Teams] Credenciales de Azure/Microsoft Graph no encontradas.");
    return {
      success: false,
      configured: false,
      provider: "fallback",
      message: "Credenciales de Microsoft 365 no configuradas en el servidor.",
    };
  }

  const { clientName, clientEmail, clientPhone, serviceName, date, timeSlot, notes, code } = params;
  const duration = params.durationMinutes || 45;
  const { startISO, endISO } = buildDateTimeISO(date, timeSlot, duration);

  try {
    const token = await getMicrosoftGraphToken(tenantId, clientId, clientSecret);

    const eventPayload = {
      subject: `🟣 Asesoría VIP Next: ${serviceName} - ${clientName}`,
      body: {
        contentType: "HTML",
        content: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b;">
            <div style="background: linear-gradient(135deg, #4F52B2 0%, #3B3E99 100%); padding: 24px; border-radius: 12px 12px 0 0; color: #ffffff;">
              <h2 style="margin: 0; font-size: 20px; font-weight: 800;">Next Connection Group • Microsoft Teams</h2>
              <p style="margin: 6px 0 0; font-size: 14px; opacity: 0.9;">Cita VIP y Asesoría Personalizada</p>
            </div>
            <div style="padding: 24px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
              <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                <tr><td style="padding: 8px 0; color: #64748b; width: 140px;"><strong>Radicado:</strong></td><td style="font-weight: 700; color: #4F52B2;">${code || "CITA-VIP"}</td></tr>
                <tr><td style="padding: 8px 0; color: #64748b;"><strong>Cliente:</strong></td><td style="font-weight: 700;">${clientName}</td></tr>
                <tr><td style="padding: 8px 0; color: #64748b;"><strong>Correo:</strong></td><td>${clientEmail}</td></tr>
                <tr><td style="padding: 8px 0; color: #64748b;"><strong>Teléfono:</strong></td><td>${clientPhone || "No especificado"}</td></tr>
                <tr><td style="padding: 8px 0; color: #64748b;"><strong>Servicio:</strong></td><td style="font-weight: 700;">${serviceName}</td></tr>
                <tr><td style="padding: 8px 0; color: #64748b;"><strong>Fecha y Hora:</strong></td><td>${date} • ${timeSlot} (Hora Colombia)</td></tr>
                <tr><td style="padding: 8px 0; color: #64748b;"><strong>Canal Oficial:</strong></td><td style="color: #4F52B2; font-weight: 700;">🟣 Microsoft Teams (Reunión Virtual)</td></tr>
                ${notes ? `<tr><td style="padding: 8px 0; color: #64748b;"><strong>Dudas / Notas:</strong></td><td>${notes}</td></tr>` : ""}
              </table>
              <div style="margin-top: 24px; padding: 16px; background-color: #ede9fe; border-radius: 8px; border-left: 4px solid #6366f1;">
                <p style="margin: 0; font-size: 13px; color: #4338ca;">
                  Esta cita ha sido sincronizada automáticamente con Microsoft Teams y Outlook Calendar. Puedes unirte desde tu navegador, la app de Teams en PC o celular.
                </p>
              </div>
            </div>
          </div>
        `,
      },
      start: {
        dateTime: startISO,
        timeZone: "SA Pacific Standard Time",
      },
      end: {
        dateTime: endISO,
        timeZone: "SA Pacific Standard Time",
      },
      location: {
        displayName: "Microsoft Teams (Reunión Virtual)",
      },
      attendees: [
        {
          emailAddress: {
            address: clientEmail.trim().toLowerCase(),
            name: clientName,
          },
          type: "required",
        },
        ...((params.additionalEmails || [])
          .filter((e) => e && e.trim() && e.trim().toLowerCase() !== clientEmail.trim().toLowerCase())
          .map((e) => ({
            emailAddress: {
              address: e.trim().toLowerCase(),
              name: e.trim().split("@")[0],
            },
            type: "required",
          }))
        ),
      ],
      isOnlineMeeting: true,
      onlineMeetingProvider: "teamsForBusiness",
    };

    const res = await fetch(`https://graph.microsoft.com/v1.0/users/${organizerEmail}/calendar/events`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eventPayload),
    });

    const data = await res.json();

    if (!res.ok || !data.id) {
      console.error("[Microsoft Graph API Error]", data);
      return {
        success: false,
        configured: true,
        provider: "teams",
        error: data.error?.message || "No se pudo crear la reunión en Microsoft Teams.",
      };
    }

    const joinUrl = data.onlineMeeting?.joinUrl;

    return {
      success: true,
      configured: true,
      provider: "teams",
      eventId: data.id,
      teamsJoinUrl: joinUrl,
      webLink: data.webLink,
    };
  } catch (error: any) {
    console.error("[Microsoft Teams Service Error]:", error);
    return {
      success: false,
      configured: true,
      provider: "teams",
      error: error?.message || "Error de conexión con Microsoft Graph.",
    };
  }
}

/**
 * Cancela o elimina un evento de Teams / Outlook mediante su eventId
 */
export async function cancelMicrosoftTeamsMeeting(eventId: string): Promise<boolean> {
  const tenantId = process.env.MICROSOFT_TENANT_ID;
  const clientId = process.env.MICROSOFT_CLIENT_ID;
  const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
  const organizerEmail = process.env.MICROSOFT_ORGANIZER_EMAIL || "ceo@nextconnectiongroup.com";

  if (!tenantId || !clientId || !clientSecret || !eventId) {
    return false;
  }

  try {
    const token = await getMicrosoftGraphToken(tenantId, clientId, clientSecret);
    const res = await fetch(`https://graph.microsoft.com/v1.0/users/${organizerEmail}/calendar/events/${eventId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.status === 204;
  } catch (err) {
    console.error("Error cancelling Teams meeting:", err);
    return false;
  }
}
