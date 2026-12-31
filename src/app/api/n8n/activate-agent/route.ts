import { NextRequest, NextResponse } from "next/server";
import { doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { CORS_HEADERS, summarizeCaseDocuments } from "../../../../lib/n8nAuth";

const BOT_USERNAME = "NextConnectionCreditosBot";
const DEFAULT_N8N_API_KEY = "nx_n8n_9f4a8c2e7b1d6a3f0e5c8b2a4d9f1e7c";
const DEFAULT_OUTREACH_WEBHOOK =
  "https://nextconnection.app.n8n.cloud/webhook/diana-outreach-email";

export async function OPTIONS() {
  return NextResponse.json({}, { headers: CORS_HEADERS });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildMissingClientFields(caseData: Record<string, any>): Array<{ field: string; label: string }> {
  const isEmpCase =
    String(caseData.clientType || "").toLowerCase().includes("empresa") ||
    String(caseData.clientType || "").toLowerCase().includes("juridica") ||
    Boolean(caseData.companyName);

  const missing: Array<{ field: string; label: string }> = [];
  if (!String(caseData.documentNumber || "").trim()) {
    missing.push({ field: "documentNumber", label: "Cédula o NIT" });
  }
  if (!String(caseData.email || "").trim()) {
    missing.push({ field: "email", label: "Correo electrónico" });
  }
  if (!String(caseData.phone || "").trim()) {
    missing.push({ field: "phone", label: "Teléfono / WhatsApp" });
  }
  if (!String(caseData.city || "").trim()) {
    missing.push({ field: "city", label: "Ciudad" });
  }
  if (!String(caseData.address || "").trim()) {
    missing.push({ field: "address", label: "Dirección" });
  }
  if (isEmpCase) {
    if (!String(caseData.contadorName || "").trim()) {
      missing.push({ field: "contadorName", label: "Nombre del contador" });
    }
    if (!String(caseData.contadorPhone || "").trim()) {
      missing.push({ field: "contadorPhone", label: "Teléfono del contador" });
    }
  }
  return missing;
}

async function generateDianaOutreachMessage(params: {
  displayName: string;
  code: string;
  creditType: string;
  channel: "telegram" | "email";
  missingDocs: string[];
  missingClientFields: string[];
}): Promise<string> {
  const { displayName, code, creditType, channel, missingDocs, missingClientFields } = params;
  const apiKey = process.env.GEMINI_API_KEY || "";

  const docsBlock =
    missingDocs.length > 0
      ? missingDocs.map((d) => `- ${d}`).join("\n")
      : "Ninguno (los documentos ya están completos o pendientes de confirmación).";

  const fieldsBlock =
    missingClientFields.length > 0
      ? missingClientFields.map((f) => `- ${f}`).join("\n")
      : "Ninguno.";

  const channelInstructions =
    channel === "telegram"
      ? "Escribe el mensaje para enviarse directamente por Telegram (puedes usar viñetas simples con • y saltos de línea naturales, sin markdown complejo como ** o ##). Invítalo a mandarte los archivos por este mismo chat de a poquito, en PDF o foto bien clarita."
      : "Escribe el mensaje para el cuerpo de un correo electrónico cálido y cercano (sin asunto, sin firma formal larga, sin markdown como ** o ##, sin URLs porque debajo habrá un botón destacado para abrir el chat de Telegram con Diana). Invítalo a darle clic al botón de abajo para seguir por Telegram y mandarte sus documentos de a poquito.";

  const prompt = `Eres Diana, asesora humana y cercana de Next Connection en Colombia. Acabas de reunirte o abrir un estudio de crédito para un cliente y ahora le vas a escribir tú misma el primer mensaje para seguir con su proceso.

Datos reales del estudio:
- Nombre del cliente / empresa: ${displayName}
- Código de radicado: ${code || "en proceso"}
- Línea / tipo de crédito: ${creditType || "estudio de crédito"}
- Documentos obligatorios que faltan:
${docsBlock}
- Datos del perfil que faltan (opcional preguntar si quiere agregarlos):
${fieldsBlock}

Instrucciones de tono y contenido:
1. Tono 100% humano, cálido, natural y colombiano (nada robótico, nada de "Estimado usuario", nada de lenguaje corporativo frío).
2. Preséntate brevemente como Diana de Next Connection y dile que le escribes para seguir con el proceso de su crédito (menciona el radicado ${code} de forma natural si existe).
3. Si hay documentos faltantes, menciónalos de forma clara y amigable.
4. Si hay datos del perfil faltantes, pregúntale con mucha naturalidad si también quiere anexarlos por el chat.
5. ${channelInstructions}
6. Sé concisa (máximo 160 palabras). Responde únicamente con el texto del mensaje listo para enviar.`;

  if (apiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.75,
              maxOutputTokens: 350,
            },
          }),
        }
      );

      if (res.ok) {
        const json = await res.json();
        const generated = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof generated === "string" && generated.trim().length > 20) {
          return generated.trim();
        }
      } else {
        console.warn("[activate-agent] Gemini HTTP", res.status);
      }
    } catch (err) {
      console.warn("[activate-agent] Gemini generation fallback:", err);
    }
  } else {
    console.warn("[activate-agent] GEMINI_API_KEY no configurado; usando fallback natural.");
  }

  // Fallback breve solo si Gemini no responde
  const cleanDocs = missingDocs.map((d) => `• ${d}`).join("\n");
  const fieldsHint =
    missingClientFields.length > 0
      ? `\n\nAdemás, si quieres también aprovechamos para completar: ${missingClientFields.join(", ")}.`
      : "";

  if (channel === "telegram") {
    return missingDocs.length > 0
      ? `Hola ${displayName}, ¿cómo vas? Soy Diana de Next Connection. Te escribo para seguir con el proceso de tu crédito${code ? ` (${code})` : ""}. Para avanzar, mándame por aquí en PDF o foto bien clarita:\n\n${cleanDocs}${fieldsHint}\n\nMe los puedes ir pasando de a poquito y te confirmo enseguida.`
      : `Hola ${displayName}, ¿cómo vas? Soy Diana de Next Connection. Te escribo para seguir con el proceso de tu crédito${code ? ` (${code})` : ""}. Ya veo tus documentos al día${fieldsHint} Cualquier duda me cuentas por aquí.`;
  }

  return missingDocs.length > 0
    ? `Hola ${displayName}, ¿cómo vas? Soy Diana de Next Connection. Te escribo para seguir con el proceso de tu crédito${code ? ` (${code})` : ""}. Para avanzar más rápido, dale clic al botón de abajo y seguimos por Telegram donde me puedes ir pasando:\n\n${cleanDocs}${fieldsHint}`
    : `Hola ${displayName}, ¿cómo vas? Soy Diana de Next Connection. Te escribo para seguir con el proceso de tu crédito${code ? ` (${code})` : ""}. Dale clic al botón de abajo para seguir hablando por Telegram y revisar cualquier detalle pendiente.${fieldsHint}`;
}

function buildOutreachEmailHtml(params: {
  displayName: string;
  code: string;
  message: string;
  telegramDeepLink: string;
}): string {
  const { displayName, code, message, telegramDeepLink } = params;
  const formattedBody = escapeHtml(message).replace(/\n/g, "<br/>");

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Seguimos con tu crédito — Next Connection</title>
</head>
<body style="margin:0;padding:24px;background-color:#F4F6F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1E293B;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:580px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;box-shadow:0 8px 24px rgba(15,23,42,0.06);">
    <tr>
      <td style="background:#0F172A;padding:24px 28px;color:#FFFFFF;">
        <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#38BDF8;font-weight:700;margin-bottom:6px;">
          Next Connection
        </div>
        <h1 style="margin:0;font-size:20px;font-weight:700;line-height:1.3;">
          Seguimos con tu estudio de crédito${code ? ` · ${escapeHtml(code)}` : ""}
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <div style="font-size:15px;line-height:1.65;color:#334155;margin-bottom:24px;">
          ${formattedBody}
        </div>
        <div style="text-align:center;margin:28px 0 20px;">
          <a href="${escapeHtml(telegramDeepLink)}" target="_blank" rel="noopener noreferrer"
             style="display:inline-block;background:#0284C7;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:15px;padding:14px 28px;border-radius:10px;">
            Continuar con Diana por Telegram
          </a>
        </div>
        <p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:#64748B;text-align:center;">
          Si el botón no abre, copia este enlace en tu navegador o celular:<br />
          <a href="${escapeHtml(telegramDeepLink)}" style="color:#0284C7;word-break:break-all;">${escapeHtml(telegramDeepLink)}</a>
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 28px;background:#F8FAFC;border-top:1px solid #E2E8F0;font-size:12px;color:#94A3B8;text-align:center;">
        Mensaje de acompañamiento para ${escapeHtml(displayName)} · Equipo Next Connection
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * POST /api/n8n/activate-agent
 * Activación autónoma con 1 clic desde `next-admin`.
 * Diana (Gemini 3.5 Flash-Lite) redacta su mensaje natural según el estado real del estudio
 * y contacta automáticamente al cliente por Telegram (si ya está vinculado) o por correo Outlook vía n8n.
 */
export async function POST(req: NextRequest) {
  try {
    if (!db) {
      return NextResponse.json(
        { ok: false, error: "Firebase Firestore no está configurado." },
        { status: 500, headers: CORS_HEADERS }
      );
    }

    const body = await req.json();
    const { caseId = "", active = true, telegramChatId = "" } = body || {};

    const cleanCaseId = String(caseId || "").trim();
    if (!cleanCaseId) {
      return NextResponse.json(
        { ok: false, error: "Debes enviar `caseId`." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const caseRef = doc(db, "credit_cases", cleanCaseId);
    const snap = await getDoc(caseRef);
    if (!snap.exists()) {
      return NextResponse.json(
        { ok: false, error: "Estudio de crédito no encontrado." },
        { status: 404, headers: CORS_HEADERS }
      );
    }

    const caseData = snap.data();
    const resolvedTelegramChatId = String(
      telegramChatId || caseData.telegramChatId || ""
    )
      .trim()
      .replace(/^tg_/i, "");

    const isActive = Boolean(active);
    const updatePayload: Record<string, any> = {
      aiAgentActive: isActive,
      aiAgentStatus: isActive
        ? "recolectando_documentos"
        : caseData.readyForHumanReview
        ? "listo_para_revision_humana"
        : "pausado",
      updatedAt: serverTimestamp(),
    };

    if (isActive) {
      updatePayload.aiAgentActivatedAt = serverTimestamp();
    }
    if (resolvedTelegramChatId) {
      updatePayload.telegramChatId = resolvedTelegramChatId;
    }

    await updateDoc(caseRef, updatePayload);

    const code = String(caseData.code || "").trim();
    const telegramDeepLink = code
      ? `https://t.me/${BOT_USERNAME}?start=${encodeURIComponent(code)}`
      : `https://t.me/${BOT_USERNAME}`;

    const summary = summarizeCaseDocuments(caseData.documents);
    const requiredMissing = summary.missingDocuments.filter((d) => d.required);
    const missingClientFields = buildMissingClientFields(caseData);
    const displayName = String(
      caseData.companyName || caseData.clientName || "Hola"
    ).trim();
    const firstOrShortName = displayName.split(" ")[0] || displayName;
    const creditType = String(caseData.creditType || "crédito").replace(/_/g, " ");
    const clientEmail = String(caseData.email || "").trim();

    let telegramMessageSent = false;
    let telegramError: string | null = null;
    let emailSent = false;
    let emailError: string | null = null;
    let contactedVia: "telegram" | "email" | "none" = "none";

    if (isActive) {
      const missingDocTitles = requiredMissing.map((d) => d.title.replace(/_/g, " "));
      const missingFieldLabels = missingClientFields.map((f) => f.label);

      // Canal 1: Telegram directo si ya está vinculado
      if (resolvedTelegramChatId) {
        const botToken = process.env.TELEGRAM_BOT_TOKEN || "";
        if (!botToken) {
          telegramError = "TELEGRAM_BOT_TOKEN no configurado";
        } else {
          const telegramText = await generateDianaOutreachMessage({
            displayName: firstOrShortName,
            code,
            creditType,
            channel: "telegram",
            missingDocs: missingDocTitles,
            missingClientFields: missingFieldLabels,
          });

          try {
            const tgRes = await fetch(
              `https://api.telegram.org/bot${botToken}/sendMessage`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  chat_id: resolvedTelegramChatId,
                  text: telegramText,
                }),
              }
            );
            const tgJson = await tgRes.json();
            if (tgRes.ok && tgJson?.ok) {
              telegramMessageSent = true;
              contactedVia = "telegram";
            } else {
              telegramError = tgJson?.description || `HTTP ${tgRes.status}`;
            }
          } catch (err: any) {
            telegramError = err?.message || "No se pudo enviar mensaje a Telegram.";
          }
        }
      }

      // Canal 2: Correo automático vía Microsoft Outlook en n8n si no hay Telegram (o falló)
      if (!telegramMessageSent && clientEmail) {
        const emailText = await generateDianaOutreachMessage({
          displayName,
          code,
          creditType,
          channel: "email",
          missingDocs: missingDocTitles,
          missingClientFields: missingFieldLabels,
        });

        const htmlBody = buildOutreachEmailHtml({
          displayName,
          code,
          message: emailText,
          telegramDeepLink,
        });

        const webhookUrl =
          process.env.N8N_OUTREACH_WEBHOOK_URL || DEFAULT_OUTREACH_WEBHOOK;
        const n8nApiKey = process.env.N8N_API_KEY || DEFAULT_N8N_API_KEY;
        const subject = code
          ? `Seguimos con tu proceso de crédito (${code}) — Diana de Next Connection`
          : `Seguimos con tu proceso de crédito — Diana de Next Connection`;

        try {
          const hookRes = await fetch(webhookUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-n8n-api-key": n8nApiKey,
            },
            body: JSON.stringify({
              to: clientEmail,
              subject,
              htmlBody,
              caseId: cleanCaseId,
              code,
            }),
          });

          if (hookRes.ok) {
            emailSent = true;
            contactedVia = "email";
          } else {
            const errText = await hookRes.text().catch(() => "");
            emailError = errText || `HTTP ${hookRes.status}`;
          }
        } catch (err: any) {
          emailError = err?.message || "No se pudo contactar el webhook de Outlook.";
        }
      }
    }

    return NextResponse.json(
      {
        ok: true,
        caseId: cleanCaseId,
        code,
        aiAgentActive: isActive,
        aiAgentStatus: updatePayload.aiAgentStatus,
        contactedVia,
        telegramMessageSent,
        emailSent,
        telegramError,
        emailError,
        telegramDeepLink,
        missingCount: requiredMissing.length,
        missingClientFieldsCount: missingClientFields.length,
      },
      { headers: CORS_HEADERS }
    );
  } catch (error: any) {
    console.error("[POST /api/n8n/activate-agent] Error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error?.message || "Error activando el agente en el estudio.",
      },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
