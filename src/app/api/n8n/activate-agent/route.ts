import { NextRequest, NextResponse } from "next/server";
import { doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { CORS_HEADERS, summarizeCaseDocuments } from "../../../../lib/n8nAuth";

const BOT_USERNAME = "NextConnectionCreditosBot";

export async function OPTIONS() {
  return NextResponse.json({}, { headers: CORS_HEADERS });
}

/**
 * POST /api/n8n/activate-agent
 * Activado desde `next-admin` cuando Diana ya creó el estudio de crédito.
 * Actualiza `aiAgentActive`, `aiAgentStatus`, `telegramChatId` opcional,
 * genera el deep link de Telegram (`https://t.me/NextConnectionCreditosBot?start=CRED-XXXX`)
 * y, si el estudio ya tiene `telegramChatId`, envía de inmediato el saludo inicial con los faltantes.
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
    const {
      caseId = "",
      active = true,
      telegramChatId = "",
      sendInitialMessage = true,
      customMessage = "",
    } = body || {};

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

    let telegramMessageSent = false;
    let telegramError: string | null = null;

    if (isActive && resolvedTelegramChatId && sendInitialMessage !== false) {
      const botToken =
        process.env.TELEGRAM_BOT_TOKEN ||
        "9251877162:AAHmwQHCq_ZQybYnEahCH9hF2jKt0EWPB10";
      const displayName = String(
        caseData.companyName || caseData.clientName || "Hola"
      )
        .trim()
        .split(" ")[0];

      const customText = String(customMessage || "").trim();
      let text = "";
      if (customText) {
        text = customText;
      } else if (requiredMissing.length > 0) {
        const listText = requiredMissing
          .map((d) => `• ${d.title.replace(/_/g, " ")}`)
          .join("\n");
        text = `Hola ${displayName}, ¿cómo vas? Soy Diana de Next Connection.\n\nTe escribo para seguir con el proceso de tu crédito (radicado ${code}). Para avanzar, mándame por aquí en PDF o foto bien clarita los documentos que nos faltan:\n\n${listText}\n\nMe los puedes ir pasando de a poquito, yo los reviso y te confirmo enseguida.`;
      } else {
        text = `Hola ${displayName}, ¿cómo vas? Soy Diana de Next Connection. Te escribo para seguir con el proceso de tu crédito (${code}). Ya veo tus documentos al día, lo reviso con el equipo y te cuento cualquier cosita.`;
      }

      try {
        const tgRes = await fetch(
          `https://api.telegram.org/bot${botToken}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: resolvedTelegramChatId,
              text,
            }),
          }
        );
        const tgJson = await tgRes.json();
        if (tgRes.ok && tgJson?.ok) {
          telegramMessageSent = true;
        } else {
          telegramError = tgJson?.description || `HTTP ${tgRes.status}`;
        }
      } catch (err: any) {
        telegramError = err?.message || "No se pudo enviar mensaje a Telegram.";
      }
    }

    return NextResponse.json(
      {
        ok: true,
        caseId: cleanCaseId,
        code,
        aiAgentActive: isActive,
        aiAgentStatus: updatePayload.aiAgentStatus,
        telegramChatId: resolvedTelegramChatId || null,
        telegramDeepLink,
        telegramMessageSent,
        telegramError,
        missingCount: requiredMissing.length,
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
