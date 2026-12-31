import { NextRequest, NextResponse } from "next/server";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../../../lib/firebase";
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
 * POST /api/n8n/case
 * Busca un expediente activo del cliente por teléfono o correo.
 * Si `createIfMissing` es true y no existe expediente activo, crea el cliente (si no existe en `users`)
 * y crea un nuevo radicado en `credit_cases` con los documentos exactos de la matriz de `next-admin`.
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
      clientName = "",
      companyName = "",
      documentType = "",
      documentNumber = "",
      clientType = "persona_natural", // "persona_natural" | "empresa"
      economicActivity = "",
      creditType = "libre_inversion",
      amount = 0,
      termMonths = 36,
      bankName = "",
      createIfMissing = false,
      channel = "whatsapp",
    } = body || {};

    const cleanCaseId = String(rawCaseId || "").trim();
    const cleanCode = String(rawCode || "").trim().toUpperCase();
    const cleanTelegramChatId = String(telegramChatId || "").trim().replace(/^tg_/i, "");
    const cleanDocNum = String(documentNumber || "").replace(/\D/g, "");
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPhone = normalizePhone(phone);

    if (!cleanCaseId && !cleanCode && !cleanTelegramChatId && !cleanDocNum && !cleanPhone && !cleanEmail) {
      return NextResponse.json(
        {
          ok: false,
          error: "Debes enviar al menos `code`, `telegramChatId`, `documentNumber`, `phone` o `email` para buscar el expediente.",
        },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // 1. Search existing credit_cases by caseId, code, telegramChatId, documentNumber, phone or email
    let activeCase: any = null;

    if (cleanCaseId) {
      const directSnap = await getDoc(doc(db, "credit_cases", cleanCaseId));
      if (directSnap.exists()) {
        activeCase = { id: directSnap.id, ...directSnap.data() };
      }
    }

    if (!activeCase) {
      const casesSnap = await getDocs(collection(db, "credit_cases"));
      const matchingCases: any[] = [];
      casesSnap.forEach((d) => {
        const data = d.data();
        const codeMatch = cleanCode && String(data.code || "").trim().toUpperCase() === cleanCode;
        const tgMatch =
          cleanTelegramChatId &&
          String(data.telegramChatId || "").trim().replace(/^tg_/i, "") === cleanTelegramChatId;
        const docMatch =
          cleanDocNum &&
          cleanDocNum.length >= 5 &&
          String(data.documentNumber || "").replace(/\D/g, "") === cleanDocNum;
        const emailMatch = cleanEmail && String(data.email || "").trim().toLowerCase() === cleanEmail;
        const phoneMatch = cleanPhone && phonesMatch(data.phone, cleanPhone);
        if (codeMatch || tgMatch || docMatch || emailMatch || phoneMatch) {
          matchingCases.push({ id: d.id, ...data });
        }
      });

      // Prefer exact code match first, then active non-closed cases, then most recent
      matchingCases.sort((a, b) => {
        const aExact = cleanCode && String(a.code || "").trim().toUpperCase() === cleanCode ? 1 : 0;
        const bExact = cleanCode && String(b.code || "").trim().toUpperCase() === cleanCode ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
      });
      activeCase =
        matchingCases.find((c) => !["rechazado", "cancelado", "desembolsado"].includes(c.status)) ||
        matchingCases[0] ||
        null;
    }

    if (activeCase) {
      // Link telegramChatId & activate agent on first contact if not yet linked
      const patch: Record<string, any> = {};
      if (cleanEmail && !activeCase.email) patch.email = cleanEmail;
      if (cleanPhone && !activeCase.phone && !/^tg_/i.test(String(phone))) patch.phone = cleanPhone;
      if (cleanTelegramChatId && String(activeCase.telegramChatId || "") !== cleanTelegramChatId) {
        patch.telegramChatId = cleanTelegramChatId;
        if (activeCase.aiAgentActive !== false && !activeCase.readyForHumanReview) {
          patch.aiAgentActive = true;
          patch.aiAgentStatus = "recolectando_documentos";
        }
      }
      if (Object.keys(patch).length > 0) {
        patch.updatedAt = serverTimestamp();
        await updateDoc(doc(db, "credit_cases", activeCase.id), patch);
        activeCase = { ...activeCase, ...patch };
      }

      const summary = summarizeCaseDocuments(activeCase.documents);
      const isEmpCase =
        String(activeCase.clientType || "").toLowerCase().includes("empresa") ||
        Boolean(activeCase.companyName);
      const missingClientFields: Array<{ field: string; label: string }> = [];
      if (!String(activeCase.documentNumber || "").trim()) {
        missingClientFields.push({ field: "documentNumber", label: "Cédula o NIT" });
      }
      if (!String(activeCase.email || cleanEmail || "").trim()) {
        missingClientFields.push({ field: "email", label: "Correo electrónico" });
      }
      if (!String(activeCase.phone || cleanPhone || "").trim()) {
        missingClientFields.push({ field: "phone", label: "Teléfono / WhatsApp" });
      }
      if (!String(activeCase.city || "").trim()) {
        missingClientFields.push({ field: "city", label: "Ciudad" });
      }
      if (!String(activeCase.address || "").trim()) {
        missingClientFields.push({ field: "address", label: "Dirección" });
      }
      if (isEmpCase) {
        if (!String(activeCase.contadorName || "").trim()) {
          missingClientFields.push({ field: "contadorName", label: "Nombre del contador" });
        }
        if (!String(activeCase.contadorPhone || "").trim()) {
          missingClientFields.push({ field: "contadorPhone", label: "Teléfono del contador" });
        }
      }

      return NextResponse.json(
        {
          ok: true,
          found: true,
          created: false,
          caseId: activeCase.id,
          code: activeCase.code,
          clientName: activeCase.companyName || activeCase.clientName || "",
          clientType: activeCase.clientType || "persona_natural",
          documentNumber: activeCase.documentNumber || "",
          city: activeCase.city || "",
          address: activeCase.address || "",
          contadorName: activeCase.contadorName || "",
          contadorPhone: activeCase.contadorPhone || "",
          economicActivity: activeCase.economicActivity || "",
          creditType: activeCase.creditType || "libre_inversion",
          amount: activeCase.amount || 0,
          status: activeCase.status || "estudio_inicial",
          phone: activeCase.phone || cleanPhone,
          email: activeCase.email || cleanEmail,
          telegramChatId: activeCase.telegramChatId || cleanTelegramChatId || "",
          aiAgentActive: Boolean(activeCase.aiAgentActive),
          aiAgentStatus: activeCase.aiAgentStatus || (activeCase.readyForHumanReview ? "listo_para_revision_humana" : "inactivo"),
          readyForHumanReview: Boolean(activeCase.readyForHumanReview),
          missingClientFields,
          ...summary,
        },
        { headers: CORS_HEADERS }
      );
    }

    if (!createIfMissing) {
      return NextResponse.json(
        {
          ok: true,
          found: false,
          created: false,
          message:
            "NO se encontró ningún estudio de crédito creado para este cliente. NO crees uno nuevo. Pídele amablemente su número de radicado (ej. CRED-2026-1234), su número de cédula/NIT o el correo con el que lo registró Diana.",
        },
        { headers: CORS_HEADERS }
      );
    }

    // 2. Find or create user in `users` collection
    const usersSnap = await getDocs(collection(db, "users"));
    let userId = "";
    usersSnap.forEach((d) => {
      if (userId) return;
      const u = d.data();
      const emailMatch = cleanEmail && String(u.email || "").trim().toLowerCase() === cleanEmail;
      const phoneMatch = cleanPhone && phonesMatch(u.phone || u.telefono, cleanPhone);
      if (emailMatch || phoneMatch) {
        userId = d.id;
      }
    });

    const isEmp =
      String(clientType).toLowerCase().includes("empresa") ||
      String(clientType).toLowerCase().includes("juridica") ||
      Boolean(companyName);

    const finalName = String(companyName || clientName || "Cliente WhatsApp").trim();
    const finalDocType = documentType || (isEmp ? "NIT" : "CC");

    if (!userId) {
      const newUserRef = doc(collection(db, "users"));
      userId = newUserRef.id;
      await setDoc(newUserRef, {
        name: finalName,
        displayName: finalName,
        email: cleanEmail,
        phone: cleanPhone,
        clientType: isEmp ? "empresa" : "persona_natural",
        documentType: finalDocType,
        documentNumber: String(documentNumber || "").trim(),
        ...(isEmp ? { companyName: finalName } : {}),
        role: "client",
        source: `n8n_${channel}`,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // 3. Load required documents from `config_general/bancos_formularios` matrix
    const configSnap = await getDoc(doc(db, "config_general", "bancos_formularios"));
    const configData = configSnap.exists() ? configSnap.data() : {};
    const documentTypes: any[] = Array.isArray(configData.documentTypes) ? configData.documentTypes : [];
    const globalMatrix: Record<string, string[]> = configData.globalMatrix || {};

    let resolvedProfile = String(economicActivity || "").trim();
    if (!resolvedProfile) {
      resolvedProfile = isEmp
        ? globalMatrix["empresa_y_rep_legal"]
          ? "empresa_y_rep_legal"
          : "empresa"
        : "asalariado_empleado";
    }

    const docMap = new Map<string, any>();
    for (const dt of documentTypes) {
      if (dt?.id) docMap.set(dt.id, dt);
    }

    const matrixIds = Array.isArray(globalMatrix[resolvedProfile]) ? globalMatrix[resolvedProfile] : [];
    const documents = matrixIds
      .map((id) => docMap.get(id))
      .filter(Boolean)
      .map((dt: any) => ({
        id: dt.id,
        title: dt.title || dt.name || dt.id,
        description: dt.description || "",
        required: dt.required !== false,
        status: "pendiente",
      }));

    // 4. Create the new credit case in Firestore (`credit_cases`)
    const caseRef = doc(collection(db, "credit_cases"));
    const caseId = caseRef.id;
    const code = `CRED-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const parsedAmount = Number(amount) || 0;
    const parsedTerm = Number(termMonths) || 36;

    const caseData: Record<string, any> = {
      id: caseId,
      code,
      userId,
      clientName: finalName,
      clientType: isEmp ? "empresa" : "persona_natural",
      documentType: finalDocType,
      documentNumber: String(documentNumber || "").trim(),
      email: cleanEmail,
      phone: cleanPhone,
      economicActivity: resolvedProfile,
      bankName: String(bankName || "").trim(),
      creditType: creditType || "libre_inversion",
      amount: parsedAmount,
      termMonths: parsedTerm,
      monthlyInterestRate: 0,
      monthlyRate: 0,
      estimatedMonthlyPayment: 0,
      creditLines: [
        {
          id: `line_1`,
          amount: parsedAmount,
          bankName: String(bankName || "").trim(),
          creditType: creditType || "libre_inversion",
          termMonths: parsedTerm,
          interestRate: 0,
        },
      ],
      status: "estudio_inicial",
      statusNote: `Radicado iniciado automáticamente por Agente IA vía ${channel.toUpperCase()}. Recopilando documentación requerida.`,
      studyPayment: {
        cost: 250000,
        bankName: "BANCOLOMBIA",
        accountType: "Cuenta Corriente",
        accountNumber: "29899994884",
        accountNit: "901500993",
        status: "pendiente",
      },
      documents,
      createdBy: {
        uid: "n8n-ai-agent",
        name: "Agente IA Next (n8n)",
        email: "ceo@nextconnectiongroup.com",
        role: "ia_agent",
      },
      updatedBy: {
        uid: "n8n-ai-agent",
        name: "Agente IA Next (n8n)",
        email: "ceo@nextconnectiongroup.com",
        role: "ia_agent",
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (isEmp) {
      caseData.companyName = finalName;
    }

    await setDoc(caseRef, caseData);

    const summary = summarizeCaseDocuments(documents);
    return NextResponse.json(
      {
        ok: true,
        found: true,
        created: true,
        caseId,
        code,
        userId,
        clientName: finalName,
        clientType: caseData.clientType,
        economicActivity: resolvedProfile,
        creditType: caseData.creditType,
        amount: parsedAmount,
        status: caseData.status,
        phone: cleanPhone,
        email: cleanEmail,
        ...summary,
      },
      { headers: CORS_HEADERS }
    );
  } catch (error: any) {
    console.error("[POST /api/n8n/case] Error:", error);
    return NextResponse.json(
      { ok: false, error: error?.message || "Error buscando o creando el expediente." },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
