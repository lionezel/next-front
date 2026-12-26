import { NextRequest, NextResponse } from "next/server";

export const CREDIT_LINE_OPTIONS = [
  { value: "libre_inversion", label: "Libre Inversión" },
  { value: "personal", label: "Crédito Personal" },
  { value: "negocio", label: "Empresarial / Pymes" },
  { value: "capital_trabajo", label: "Capital de Trabajo" },
  { value: "compra_cartera", label: "Compra de Cartera" },
  { value: "leasing", label: "Leasing / Maquinaria" },
  { value: "factoring", label: "Factoring / Confirming" },
  { value: "microcredito", label: "Microcrédito" },
  { value: "vehiculo", label: "Vehículo" },
  { value: "hipotecario", label: "Hipotecario / Vivienda" },
];

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key",
};

export function validateN8nApiKey(req: NextRequest): NextResponse | null {
  const configuredKey = process.env.N8N_API_KEY;
  if (!configuredKey) {
    // Allow local dev testing if N8N_API_KEY is not yet configured, but warn in logs
    console.warn("[n8n API] N8N_API_KEY no está definida en .env. Configúrala en producción.");
    return null;
  }

  const provided =
    req.headers.get("x-api-key") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    req.nextUrl.searchParams.get("apiKey");

  if (!provided || provided !== configuredKey) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized: invalid or missing x-api-key" },
      { status: 401, headers: CORS_HEADERS }
    );
  }
  return null;
}

export function normalizePhone(raw?: string | null): string {
  if (!raw) return "";
  const digits = String(raw).replace(/\D/g, "");
  // Keep last 10 digits for Colombian mobile matching (e.g. +57 300... -> 300...)
  if (digits.length > 10 && digits.startsWith("57")) {
    return digits.slice(2);
  }
  return digits;
}

export function phonesMatch(a?: string | null, b?: string | null): boolean {
  const na = normalizePhone(a);
  const nb = normalizePhone(b);
  if (!na || !nb) return false;
  return na === nb || na.endsWith(nb) || nb.endsWith(na);
}

export function summarizeCaseDocuments(documents: any[] = []) {
  const safeDocs = Array.isArray(documents) ? documents : [];
  const uploadedDocuments = safeDocs
    .filter((d) => Boolean(d?.fileUrl) || d?.status === "aprobado" || d?.status === "en_revision")
    .map((d) => ({
      id: d.id,
      title: d.title || d.name || d.id,
      status: d.status || "en_revision",
      fileName: d.fileName || null,
      fileUrl: d.fileUrl || null,
    }));

  const missingDocuments = safeDocs
    .filter((d) => !d?.fileUrl && d?.status !== "aprobado" && d?.status !== "en_revision")
    .map((d) => ({
      id: d.id,
      title: d.title || d.name || d.id,
      description: d.description || "",
      required: d.required !== false,
    }));

  const requiredMissing = missingDocuments.filter((d) => d.required);

  return {
    totalDocuments: safeDocs.length,
    uploadedCount: uploadedDocuments.length,
    missingCount: missingDocuments.length,
    requiredMissingCount: requiredMissing.length,
    isComplete: safeDocs.length > 0 && requiredMissing.length === 0,
    uploadedDocuments,
    missingDocuments,
  };
}
