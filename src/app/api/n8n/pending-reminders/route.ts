import { NextRequest, NextResponse } from "next/server";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { CORS_HEADERS, summarizeCaseDocuments, validateN8nApiKey } from "../../../../lib/n8nAuth";

export async function OPTIONS() {
  return NextResponse.json({}, { headers: CORS_HEADERS });
}

/**
 * GET /api/n8n/pending-reminders
 * Devuelve todos los radicados activos que aún tienen documentos obligatorios pendientes,
 * para que el flujo programado de n8n envíe un recordatorio humano y amable por WhatsApp.
 */
export async function GET(req: NextRequest) {
  const authError = validateN8nApiKey(req);
  if (authError) return authError;

  try {
    if (!db) {
      return NextResponse.json(
        { ok: false, error: "Firebase Firestore no está configurado." },
        { status: 500, headers: CORS_HEADERS }
      );
    }

    const snap = await getDocs(collection(db, "credit_cases"));
    const pendingCases: any[] = [];

    snap.forEach((d) => {
      const c = d.data();
      if (["rechazado", "cancelado", "desembolsado", "aprobado"].includes(c.status)) return;
      if (!c.phone && !c.email) return;

      const summary = summarizeCaseDocuments(c.documents);
      if (summary.requiredMissingCount > 0) {
        pendingCases.push({
          caseId: d.id,
          code: c.code || "",
          clientName: c.companyName || c.clientName || "Cliente",
          clientType: c.clientType || "persona_natural",
          creditType: c.creditType || "libre_inversion",
          phone: c.phone || "",
          email: c.email || "",
          uploadedCount: summary.uploadedCount,
          totalDocuments: summary.totalDocuments,
          missingDocuments: summary.missingDocuments.filter((m) => m.required),
        });
      }
    });

    return NextResponse.json(
      {
        ok: true,
        count: pendingCases.length,
        cases: pendingCases,
      },
      { headers: CORS_HEADERS }
    );
  } catch (error: any) {
    console.error("[GET /api/n8n/pending-reminders] Error:", error);
    return NextResponse.json(
      { ok: false, error: error?.message || "Error consultando expedientes pendientes." },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
