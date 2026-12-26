import { NextRequest, NextResponse } from "next/server";
import { collection, doc, getDoc, getDocs, serverTimestamp, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "../../../../lib/firebase";
import {
  CORS_HEADERS,
  normalizePhone,
  phonesMatch,
  summarizeCaseDocuments,
  validateN8nApiKey,
} from "../../../../lib/n8nAuth";

export async function OPTIONS() {
  return NextResponse.json({}, { headers: CORS_HEADERS });
}

/**
 * POST /api/n8n/upload-document
 * Recibe un archivo (en base64) que el cliente envió por WhatsApp o Outlook,
 * ya clasificado por Gemini en n8n con `documentId`, lo sube a Firebase Storage
 * y actualiza el radicado en `credit_cases` para que aparezca de inmediato en `next-admin`.
 */
export async function POST(req: NextRequest) {
  const authError = validateN8nApiKey(req);
  if (authError) return authError;

  try {
    if (!db || !storage) {
      return NextResponse.json(
        { ok: false, error: "Firebase Firestore/Storage no está configurado." },
        { status: 500, headers: CORS_HEADERS }
      );
    }

    const body = await req.json();
    const {
      caseId: rawCaseId = "",
      phone = "",
      email = "",
      documentId = "",
      documentTitle = "",
      fileName = "documento.pdf",
      mimeType = "application/pdf",
      fileBase64 = "",
      aiSummary = "",
      uploadedVia = "whatsapp", // "whatsapp" | "outlook"
    } = body || {};

    if (!fileBase64) {
      return NextResponse.json(
        { ok: false, error: "Falta `fileBase64` con el contenido del archivo." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // 1. Resolve target credit_case
    let caseId = String(rawCaseId || "").trim();
    let caseData: any = null;

    if (caseId) {
      const snap = await getDoc(doc(db, "credit_cases", caseId));
      if (snap.exists()) {
        caseData = { id: snap.id, ...snap.data() };
      }
    }

    if (!caseData && (phone || email)) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      const cleanPhone = normalizePhone(phone);
      const snap = await getDocs(collection(db, "credit_cases"));
      const matches: any[] = [];
      snap.forEach((d) => {
        const data = d.data();
        const emailMatch = cleanEmail && String(data.email || "").trim().toLowerCase() === cleanEmail;
        const phoneMatch = cleanPhone && phonesMatch(data.phone, cleanPhone);
        if (emailMatch || phoneMatch) matches.push({ id: d.id, ...data });
      });
      matches.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      caseData =
        matches.find((c) => !["rechazado", "cancelado", "desembolsado"].includes(c.status)) ||
        matches[0] ||
        null;
      if (caseData) caseId = caseData.id;
    }

    if (!caseData) {
      return NextResponse.json(
        { ok: false, error: "No se encontró un expediente activo para este cliente. Crea el radicado primero con /api/n8n/case." },
        { status: 404, headers: CORS_HEADERS }
      );
    }

    // 2. Upload file to Firebase Storage
    const cleanBase64 = String(fileBase64).includes(",")
      ? String(fileBase64).split(",").pop() || ""
      : String(fileBase64);
    const buffer = Buffer.from(cleanBase64, "base64");
    const safeFileName = String(fileName || "documento.pdf").replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `credit_cases/${caseId}/${documentId || "doc"}_${Date.now()}_${safeFileName}`;
    const storageRef = ref(storage, storagePath);

    await uploadBytes(storageRef, buffer, {
      contentType: mimeType || "application/pdf",
    });
    const fileUrl = await getDownloadURL(storageRef);

    // 3. Match document slot in caseData.documents (or append as extra doc)
    const docs: any[] = Array.isArray(caseData.documents) ? [...caseData.documents] : [];
    const targetIdx = docs.findIndex(
      (d) =>
        (documentId && d.id === documentId) ||
        (documentTitle && String(d.title || "").toLowerCase() === String(documentTitle).toLowerCase())
    );

    const nowIso = new Date().toISOString();
    if (targetIdx >= 0) {
      docs[targetIdx] = {
        ...docs[targetIdx],
        fileUrl,
        fileName: safeFileName,
        mimeType,
        status: "en_revision",
        uploadedAt: nowIso,
        uploadedVia,
        ...(aiSummary ? { aiSummary } : {}),
      };
    } else {
      docs.push({
        id: documentId || `extra_${Date.now()}`,
        title: documentTitle || safeFileName,
        description: aiSummary || `Documento recibido vía ${uploadedVia}`,
        required: false,
        fileUrl,
        fileName: safeFileName,
        mimeType,
        status: "en_revision",
        uploadedAt: nowIso,
        uploadedVia,
        ...(aiSummary ? { aiSummary } : {}),
      });
    }

    const summary = summarizeCaseDocuments(docs);

    const updatePayload: Record<string, any> = {
      documents: docs,
      updatedAt: serverTimestamp(),
      updatedBy: {
        uid: "n8n-ai-agent",
        name: "Agente IA Next (n8n)",
        email: "ceo@nextconnectiongroup.com",
        role: "ia_agent",
      },
    };

    if (summary.isComplete) {
      updatePayload.statusNote =
        "Documentación 100% completa recibida por Agente IA (WhatsApp/Outlook). Listo para estudio financiero.";
    }

    await updateDoc(doc(db, "credit_cases", caseId), updatePayload);

    return NextResponse.json(
      {
        ok: true,
        caseId,
        code: caseData.code,
        clientName: caseData.companyName || caseData.clientName,
        matchedSlot: targetIdx >= 0 ? docs[targetIdx].id : "extra",
        fileUrl,
        fileName: safeFileName,
        uploadedVia,
        ...summary,
      },
      { headers: CORS_HEADERS }
    );
  } catch (error: any) {
    console.error("[POST /api/n8n/upload-document] Error:", error);
    return NextResponse.json(
      { ok: false, error: error?.message || "Error subiendo el documento al expediente." },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
