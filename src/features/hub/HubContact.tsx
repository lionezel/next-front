"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { submitGeneralLead } from "@/src/services/firebase/leadsService";
import { VerticalKey } from "@/src/types/common";
import { BRANCH_OFFICES } from "@/src/types/appointment";
import { ECOSYSTEM_INFO } from "@/src/config/verticals";
import SuccessModal from "@/src/components/common/SuccessModal";

export default function HubContact() {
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
      const code = "GN-" + Math.floor(100000 + Math.random() * 900000);
      await submitGeneralLead({
        ...formData,
        source: "hub_contact_form",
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
      console.error("Error sending lead:", error);
      alert("Ocurrió un error al enviar tu solicitud. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contacto" className="py-20 sm:py-28 bg-[#F7F7F7] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-12 sm:mb-14">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0075EB]">
            Atención & sedes
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#191C1F] tracking-[-0.035em] leading-[1.06] mt-2">
            Oficinas presenciales y contacto directo.
          </h2>
          <p className="text-sm sm:text-base text-[#505A63] mt-3">
            Visítanos en nuestras sedes corporativas o envíanos tu consulta escrita.
          </p>
        </div>

        {/* 2-Column Revolut Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Card 1: Obsidian Dark Offices Card */}
          <div className="lg:col-span-5 rounded-[32px] bg-[#0B0C0E] text-white p-7 sm:p-9 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <span className="inline-block text-xs font-semibold uppercase tracking-[0.08em] text-[#38BDF8]">
                  Sedes corporativas
                </span>
                <h3 className="font-display text-2xl font-extrabold text-white tracking-[-0.02em] mt-1.5">
                  Atención presencial VIP
                </h3>
              </div>

              <div className="space-y-3">
                {BRANCH_OFFICES.map((branch) => (
                  <div
                    key={branch.id}
                    className="p-4 rounded-[20px] bg-white/[0.06] border border-white/10 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-white">
                        {branch.city}
                      </span>
                      <span className="text-[11px] text-white/50">{branch.name}</span>
                    </div>
                    <p className="text-xs text-white/70 leading-relaxed flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
                      <span>{branch.address}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-white/10">
              <a
                href={`https://wa.me/${ECOSYSTEM_INFO.contact.whatsapp.replace(/[^0-9]/g, "")}?text=Hola,%20quisiera%20asesoría%20sobre%20los%20servicios%20de%20Next%20Connection%20Group`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-6 rounded-full bg-white text-[#191C1F] hover:bg-[#F4F5F7] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <span>Hablar por WhatsApp directo</span>
                <ExternalLink className="w-4 h-4 opacity-70" />
              </a>
            </div>
          </div>

          {/* Card 2: Clean White Written Form */}
          <div className="lg:col-span-7 bg-white border border-black/[0.06] rounded-[32px] p-7 sm:p-9">
            <div className="mb-6">
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#191C1F] tracking-[-0.02em]">
                Déjanos tu consulta por escrito
              </h3>
              <p className="text-sm text-[#505A63] mt-1">
                Te responderemos por correo o celular en menos de 2 horas hábiles.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#191C1F] mb-1.5">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nombre y apellido"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-[#F4F5F7] border border-transparent focus:border-[#191C1F] focus:bg-white rounded-2xl px-4 py-3 text-sm text-[#191C1F] placeholder:text-[#8B95A1] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#191C1F] mb-1.5">
                    Correo electrónico *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="correo@ejemplo.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#F4F5F7] border border-transparent focus:border-[#191C1F] focus:bg-white rounded-2xl px-4 py-3 text-sm text-[#191C1F] placeholder:text-[#8B95A1] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#191C1F] mb-1.5">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="300 123 4567"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-[#F4F5F7] border border-transparent focus:border-[#191C1F] focus:bg-white rounded-2xl px-4 py-3 text-sm text-[#191C1F] placeholder:text-[#8B95A1] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#191C1F] mb-1.5">
                    Área de interés
                  </label>
                  <select
                    value={formData.verticalInterest}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        verticalInterest: e.target.value as any,
                      })
                    }
                    className="w-full bg-[#F4F5F7] border border-transparent focus:border-[#191C1F] focus:bg-white rounded-2xl px-4 py-3 text-sm text-[#191C1F] focus:outline-none transition-colors"
                  >
                    <option value="ecosistema">Asesoría General</option>
                    <option value="credito">Finanzas & Créditos</option>
                    <option value="inversiones">Inversiones & Capital</option>
                    <option value="seguros">Seguros & Pólizas</option>
                    <option value="fit">Nutrición & Fit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#191C1F] mb-1.5">
                  Mensaje o consulta
                </label>
                <textarea
                  rows={3}
                  placeholder="Cuéntanos brevemente qué necesitas..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-[#F4F5F7] border border-transparent focus:border-[#191C1F] focus:bg-white rounded-2xl px-4 py-3 text-sm text-[#191C1F] placeholder:text-[#8B95A1] focus:outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="revolut-pill-dark w-full sm:w-auto px-8 py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <span>Enviando mensaje...</span>
                ) : (
                  <>
                    <span>Enviar mensaje</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      <SuccessModal
        isOpen={success}
        onClose={() => setSuccess(false)}
        title="¡Mensaje Enviado con Éxito!"
        message="Hemos recibido tus datos correctamente. Un asesor se comunicará contigo muy pronto."
        referenceCode={referenceCode}
      />
    </section>
  );
}
