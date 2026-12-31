import { NextRequest, NextResponse } from "next/server";
import { collection, doc, getDoc, getDocs, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { CORS_HEADERS, normalizePhone, validateN8nApiKey } from "../../../../lib/n8nAuth";

export async function OPTIONS() {
  return NextResponse.json({}, { headers: CORS_HEADERS });
}

function computeMissingClientFields(data: Record<string, any>) {
  const missing: Array<{ field: string; label: string }> = [];
  if (!String(data.documentNumber || "").trim()) {
    missing.push({ field: "documentNumber", label: "Cédula o NIT" });
  }
  if (!String(data.email || "").trim()) {
    missing.push({ field: "email", label: "Correo electrónico" });
  }
  if (!String(data.phone || "").trim()) {
    missing.push({ field: "phone", label: "Teléfono / WhatsApp" });
  }
  if (!String(data.city || "").trim()) {
    missing.push({ field: "city", label: "Ciudad" });
  }
  if (!String(data.address || "").trim()) {
    missing.push({ field: "address", label: "Dirección" });
  }
  const isEmpresa =
    String(data.clientType || "").toLowerCase().includes("empresa") ||
    Boolean(data.companyName);
  if (isEmpresa) {
    if (!String(data.contadorName || "").trim()) {
      missing.push({ field: "contadorName", label: "Nombre del contador" });
    }
    if (!String(data.contadorPhone || "").trim()) {
      missing.push({ field: "contadorPhone", label: "Teléfono del contador" });
    }
  }
  return missing;
}

/**
 * POST /api/n8n/update-client-data
 * Guarda datos faltantes del cliente (cédula/NIT, correo, teléfono, ciudad, dirección,
 * datos del contador, representante legal) tanto en `credit_cases/{caseId}` como en `users/{userId}`.
 */
export async function POST(req: NextRequest) {
  const authError = validateN8nApiKey(req);
  if (authError) return authError;

  try {
    if (!db) {
      return NextResponse.json(
        { ok: false, error: "Firebase Firestore no está configurado." },
        { status: 500, headers: CORS_HEADERS }
      );
    }

    const body = await req.json();
    const {
      caseId: rawCaseId = "",
      code: rawCode = "",
      telegramChatId = "",
      phone = "",
      email = "",
      documentNumber = "",
      documentType = "",
      city = "",
      address = "",
      contadorName = "",
      contadorPhone = "",
      contadorEmail = "",
      repLegalName = "",
    } = body || {};

    const cleanCaseId = String(rawCaseId || "").trim();
    const cleanCode = String(rawCode || "").trim().toUpperCase();
    const cleanTg = String(telegramChatId || "").trim().replace(/^tg_/i, "");

    let caseId = "";
    let caseData: any = null;

    if (cleanCaseId) {
      const snap = await getDoc(doc(db, "credit_cases", cleanCaseId));
      if (snap.exists()) {
        caseId = snap.id;
        caseData = snap.data();
      }
    }

    if (!caseData && (cleanCode || cleanTg)) {
      const casesSnap = await getDocs(collection(db, "credit_cases"));
      const matches: any[] = [];
      casesSnap.forEach((d) => {
        const dData = d.data();
        const codeMatch = cleanCode && String(dData.code || "").trim().toUpperCase() === cleanCode;
        const tgMatch =
          cleanTg &&
          String(dData.telegramChatId || "").trim().replace(/^tg_/i, "") === cleanTg;
        if (codeMatch || tgMatch) {
          matches.push({ id: d.id, ...dData });
        }
      });
      matches.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      const picked =
        matches.find((c) => !["rechazado", "cancelado", "desembolsado"].includes(c.status)) ||
        matches[0];
      if (picked) {
        caseId = picked.id;
        caseData = picked;
      }
    }

    if (!caseData || !caseId) {
      return NextResponse.json(
        { ok: false, error: "No se encontró un estudio de crédito para actualizar los datos." },
        { status: 404, headers: CORS_HEADERS }
      );
    }

    const patch: Record<string, any> = {};
    const userPatch: Record<string, any> = {};
    const updatedFields: string[] = [];

    const maybeSet = (key: string, value: unknown, normalizer?: (v: string) => string) => {
      const rawStr = String(value ?? "").trim();
      if (!rawStr) return;
      const clean = normalizer ? normalizer(rawStr) : rawStr;
      if (!clean) return;
      patch[key] = clean;
      userPatch[key] = clean;
      updatedFields.push(key);
    };

    maybeSet("phone", phone, (v) => (/^tg_/i.test(v) ? "" : normalizePhone(v) || v));
    maybeSet("email", email, (v) => v.toLowerCase());
    maybeSet("documentNumber", documentNumber);
    maybeSet("documentType", documentType);
    maybeSet("city", city);
    maybeSet("address", address);
    maybeSet("contadorName", contadorName);
    maybeSet("contadorPhone", contadorPhone, (v) => normalizePhone(v) || v);
    maybeSet("contadorEmail", contadorEmail, (v) => v.toLowerCase());

    const cleanRepLegal = String(repLegalName || "").trim();
    if (cleanRepLegal) {
      patch.repLegalName = cleanRepLegal;
      userPatch.repLegalName = cleanRepLegal;
      updatedFields.push("repLegalName");
    }

    if (updatedFields.length > 0) {
      patch.updatedAt = serverTimestamp();
      patch.updatedBy = {
        uid: "n8n-ai-agent",
        name: "Agente IA Next (Diana)",
        email: "ceo@nextconnectiongroup.com",
        role: "ia_agent",
      };
      await updateDoc(doc(db, "credit_cases", caseId), patch);

      if (caseData.userId) {
        try {
          userPatch.updatedAt = serverTimestamp();
          await updateDoc(doc(db, "users", String(caseData.userId)), userPatch);
        } catch (userErr) {
          console.warn("[update-client-data] No se pudo sincronizar con users:", userErr);
        }
      }
    }

    const merged = { ...caseData, ...patch };
    const remainingMissingClientFields = computeMissingClientFields(merged);

    return NextResponse.json(
      {
        ok: true,
        caseId,
        code: caseData.code || "",
        updatedFields,
        remainingMissingClientFields,
      },
      { headers: CORS_HEADERS }
    );
  } catch (error: any) {
    console.error("[POST /api/n8n/update-client-data] Error:", error);
    return NextResponse.json(
      { ok: false, error: error?.message || "Error actualizando los datos del cliente." },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
