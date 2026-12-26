import { NextRequest, NextResponse } from "next/server";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { CORS_HEADERS, CREDIT_LINE_OPTIONS, validateN8nApiKey } from "../../../../lib/n8nAuth";

export async function OPTIONS() {
  return NextResponse.json({}, { headers: CORS_HEADERS });
}

/**
 * GET /api/n8n/matrix
 * Query params (opcionales):
 *  - clientType: "persona_natural" | "empresa"
 *  - economicActivity: id del perfil económico (ej. "asalariado_empleado", "independiente", "empresa", "empresa_y_rep_legal")
 *
 * Devuelve en vivo desde Firestore (`config_general/bancos_formularios`):
 *  - Líneas de crédito disponibles en next-admin
 *  - Perfiles económicos
 *  - Bancos aliados
 *  - Documentos requeridos exactos según la matriz configurada en next-admin
 */
export async function GET(req: NextRequest) {
  const authError = validateN8nApiKey(req);
  if (authError) return authError;

  try {
    if (!db) {
      return NextResponse.json(
        { ok: false, error: "Firebase Firestore no está configurado en el servidor." },
        { status: 500, headers: CORS_HEADERS }
      );
    }

    const clientType = (req.nextUrl.searchParams.get("clientType") || "").toLowerCase().trim();
    const economicActivity = (req.nextUrl.searchParams.get("economicActivity") || "").toLowerCase().trim();

    const snap = await getDoc(doc(db, "config_general", "bancos_formularios"));
    const data = snap.exists() ? snap.data() : {};

    const banks = Array.isArray(data.banks) ? data.banks : [];
    const documentTypes = Array.isArray(data.documentTypes) ? data.documentTypes : [];
    const economicProfiles = Array.isArray(data.economicProfiles) ? data.economicProfiles : [];
    const globalMatrix: Record<string, string[]> = data.globalMatrix || {};

    // Determine target profile key in globalMatrix
    let resolvedProfileId = economicActivity;
    if (!resolvedProfileId && clientType) {
      if (clientType === "empresa" || clientType === "juridica" || clientType === "persona_juridica") {
        resolvedProfileId = globalMatrix["empresa_y_rep_legal"]
          ? "empresa_y_rep_legal"
          : globalMatrix["empresa"]
          ? "empresa"
          : "";
      } else {
        resolvedProfileId = globalMatrix["asalariado_empleado"]
          ? "asalariado_empleado"
          : Object.keys(globalMatrix)[0] || "";
      }
    }

    const docMap = new Map<string, any>();
    for (const dt of documentTypes) {
      if (dt?.id) docMap.set(dt.id, dt);
    }

    let requiredDocuments: Array<{ id: string; title: string; description: string; required: boolean }> = [];
    if (resolvedProfileId && Array.isArray(globalMatrix[resolvedProfileId])) {
      requiredDocuments = globalMatrix[resolvedProfileId]
        .map((docId: string) => docMap.get(docId))
        .filter(Boolean)
        .map((dt: any) => ({
          id: dt.id,
          title: dt.title || dt.name || dt.id,
          description: dt.description || "",
          required: dt.required !== false,
        }));
    }

    // Build full matrix summary so the AI agent can also answer questions about any other profile
    const matrixByProfile: Record<string, Array<{ id: string; title: string; description: string }>> = {};
    for (const [profileKey, docIds] of Object.entries(globalMatrix)) {
      if (!Array.isArray(docIds)) continue;
      matrixByProfile[profileKey] = docIds
        .map((id) => docMap.get(id))
        .filter(Boolean)
        .map((dt: any) => ({
          id: dt.id,
          title: dt.title || dt.name || dt.id,
          description: dt.description || "",
        }));
    }

    return NextResponse.json(
      {
        ok: true,
        creditLines: CREDIT_LINE_OPTIONS,
        economicProfiles: economicProfiles.map((p: any) => ({
          id: p.id,
          label: p.label || p.name || p.id,
          clientType: p.clientType || (String(p.id).includes("empresa") || p.id === "rep_legal" ? "empresa" : "persona_natural"),
        })),
        banks: banks.map((b: any) => ({
          id: b.id,
          name: b.name,
          code: b.code || "",
          group: b.group || "",
        })),
        resolvedProfileId: resolvedProfileId || null,
        requiredDocuments,
        matrixByProfile,
      },
      { headers: CORS_HEADERS }
    );
  } catch (error: any) {
    console.error("[GET /api/n8n/matrix] Error:", error);
    return NextResponse.json(
      { ok: false, error: error?.message || "Error consultando la matriz de documentos." },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
