"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
} from "lucide-react";
import { submitGeneralLead } from "@/src/services/firebase/leadsService";
import { VerticalKey } from "@/src/types/common";
import { BRANCH_OFFICES } from "@/src/types/appointment";
import { ECOSYSTEM_INFO } from "@/src/config/verticals";
import SuccessModal from "@/src/components/common/SuccessModal";

export default function ContactoPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [referenceCode, setReferenceCode] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    verticalInterest: "ecosistema" as VerticalKey | "ecosistema",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const code = "NC-" + Math.floor(100000 + Math.random() * 900000);
      await submitGeneralLead({
        ...formData,
        source: "contacto_page_form",
        status: "pendiente",
      });

      setReferenceCode(code);
      setSuccess(true);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        city: "",
        verticalInterest: "ecosistema",
        message: "",
      });
    } catch (error) {
      console.error("Error enviando consulta:", error);
      alert("Ocurrió un error al enviar tu solicitud. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-140px)] bg-white text-[#111827] pb-24 md:pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-16">
        {/* Clean Editorial Header */}
        <div className="max-w-2xl mb-8 sm:mb-12 space-y-3">
          <div className="flex items-center gap-3">
            <span className="w-7 h-[1.5px] bg-[#B99A62]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#123B68]">
              Contacto directo
            </span>
          </div>
          <h1 className="font-display text-[30px] sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-[#111827]">
            Hablemos sobre tu{" "}
            <span className="text-[#123B68]">próximo paso.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
            Comunícate directamente con nuestro equipo en Medellín, Antioquia o
            déjanos tu consulta escrita.
          </p>
        </div>

        {/* 2-Column Clean Contact Architecture */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Column: Direct Contact Channels & Offices (Deep Navy Card) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-[26px] bg-[#0B1D35] text-white p-7 sm:p-8 space-y-7">
              <div>
                <h2 className="font-display text-xl font-bold text-white tracking-tight">
                  Canales oficiales
                </h2>
                <p className="text-xs text-white/65 mt-1">
                  Atención personalizada para personas y empresas.
                </p>
              </div>

              <div className="space-y-4">
                <a
                  href={`tel:${ECOSYSTEM_INFO.contact.phone.replace(/[^0-9+]/g, "")}`}
                  className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 hover:border-white/20 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-[#123B68] text-white flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/55 font-semibold">
                      Teléfono
                    </p>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      {ECOSYSTEM_INFO.contact.phone}
                    </p>
                  </div>
                </a>

                <a
                  href={`mailto:${ECOSYSTEM_INFO.contact.email}`}
                  className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 hover:border-white/20 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-[#123B68] text-white flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-white/55 font-semibold">
                      Correo electrónico
                    </p>
                    <p className="text-sm font-semibold text-white mt-0.5 break-all">
                      {ECOSYSTEM_INFO.contact.email}
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/[0.05] border border-white/10">
                  <span className="w-9 h-9 rounded-xl bg-[#123B68] text-white flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/55 font-semibold">
                      Horario de atención
                    </p>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      Lunes a Viernes • 8:00 AM – 6:00 PM
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp + Calendar Actions */}
              <div className="pt-2 space-y-2.5">
                <a
                  href={`https://wa.me/${ECOSYSTEM_INFO.contact.whatsapp.replace(/[^0-9]/g, "")}?text=Hola,%20quisiera%20comunicarme%20con%20el%20equipo%20de%20Next%20Connection%20Group`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-5 rounded-xl bg-white hover:bg-[#EAF1F8] text-[#0B1D35] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Escribir por WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>

                <Link
                  href="/citas"
                  className="w-full py-3 px-5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Calendar className="w-4 h-4 text-[#B99A62]" />
                  <span>Agendar una cita en línea</span>
                </Link>
              </div>
            </div>

            {/* Location */}
            <div className="rounded-[24px] bg-[#F6F8FB] border border-[#E5EAF0] p-6 space-y-4">
              <h3 className="font-display text-sm font-bold uppercase tracking-[0.08em] text-[#123B68]">
                Ubicación
              </h3>
              <div className="space-y-3">
                {BRANCH_OFFICES.map((branch) => (
                  <div
                    key={branch.id}
                    className="p-3.5 rounded-xl bg-white border border-[#E5EAF0] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#111827]">
                        {branch.city}
                      </span>
                      <span className="text-[11px] font-medium text-[#64748B]">
                        {branch.name}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] flex items-start gap-1.5 leading-relaxed">
                      <MapPin className="w-3.5 h-3.5 text-[#285B8E] shrink-0 mt-0.5" />
                      <span>{branch.address}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Clean Contact Form */}
          <div className="lg:col-span-7 rounded-[24px] sm:rounded-[26px] bg-white border border-[#E5EAF0] shadow-[0_6px_28px_-10px_rgba(11,29,53,0.06)] p-6 sm:p-9">
            <div className="mb-7">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
                Envíanos tu consulta
              </h2>
              <p className="text-sm text-[#64748B] mt-1">
                Completa tus datos y un asesor de nuestro equipo se pondrá en
                contacto contigo.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nombre y apellido"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    className="w-full bg-[#F6F8FB] border border-[#E5EAF0] focus:border-[#123B68] focus:bg-white rounded-xl px-4 py-3 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                    Correo electrónico *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="correo@ejemplo.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full bg-[#F6F8FB] border border-[#E5EAF0] focus:border-[#123B68] focus:bg-white rounded-xl px-4 py-3 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="312 779 4344"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full bg-[#F6F8FB] border border-[#E5EAF0] focus:border-[#123B68] focus:bg-white rounded-xl px-4 py-3 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                    Tema de interés
                  </label>
                  <select
                    value={formData.verticalInterest}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        verticalInterest: e.target.value as any,
                      })
                    }
                    className="w-full bg-[#F6F8FB] border border-[#E5EAF0] focus:border-[#123B68] focus:bg-white rounded-xl px-4 py-3 text-sm text-[#111827] focus:outline-none transition-colors"
                  >
                    <option value="ecosistema">Asesoría General</option>
                    <option value="credito">Estrategia Financiera y Liquidez</option>
                    <option value="seguros">Protección Patrimonial y Seguros</option>
                    <option value="inversiones">Inversiones y Crecimiento</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Mensaje
                </label>
                <textarea
                  rows={4}
                  placeholder="Cuéntanos brevemente en qué podemos apoyarte..."
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  className="w-full bg-[#F6F8FB] border border-[#E5EAF0] focus:border-[#123B68] focus:bg-white rounded-xl px-4 py-3 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#0B1D35] hover:bg-[#123B68] text-white text-sm font-semibold transition-all disabled:opacity-50 cursor-pointer"
              >
                <span>{loading ? "Enviando..." : "Enviar mensaje"}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </div>
        </div>
      </div>

      <SuccessModal
        isOpen={success}
        onClose={() => setSuccess(false)}
        title="Mensaje enviado"
        message="Hemos recibido tus datos correctamente. Un asesor de Next Connection Group se pondrá en contacto contigo."
        referenceCode={referenceCode}
      />
    </main>
  );
}
