"use client";

import React from "react";
import { Check, Minus, ArrowRight } from "lucide-react";

export default function ValueComparisonSection() {
  const comparisonRows = [
    {
      aspect: "Opciones de comparación",
      traditional: "Solo te ofrecen el producto de su propio banco o aseguradora.",
      nextConnection: "Comparamos simultáneamente más de 35 aseguradoras y bancos líderes.",
    },
    {
      aspect: "Costo de la asesoría",
      traditional: "Comisiones de intermediación o estudios con costos ocultos.",
      nextConnection: "100% gratuita para ti. Tarifas directas o preferenciales.",
    },
    {
      aspect: "Acompañamiento en siniestros",
      traditional: "Call centers lentos y meses de espera sin respaldo.",
      nextConnection: "Defendemos tus derechos y gestionamos cada reclamación punto a punto.",
    },
    {
      aspect: "Tiempo y tramitología",
      traditional: "Filas presenciales, copias autenticadas y semanas de espera.",
      nextConnection: "Radicación 100% digital, firma electrónica y respuesta en 24h.",
    },
    {
      aspect: "Ecosistema centralizado",
      traditional: "Créditos en un lado, seguros en otro y documentos dispersos.",
      nextConnection: "Un único portal web para gestionar créditos, pólizas y soportes.",
    },
  ];

  const handleOpenAppointment = () => {
    const el = document.getElementById("agenda-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="py-20 sm:py-28 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Revolut Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0075EB]">
              Transparencia total
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#191C1F] tracking-[-0.035em] leading-[1.06] mt-2">
              ¿Por qué elegir Next Connection y no la banca tradicional?
            </h2>
          </div>

          <button
            type="button"
            onClick={handleOpenAppointment}
            className="revolut-pill-dark px-6 py-3.5 text-sm font-semibold inline-flex items-center gap-2 self-start lg:self-auto cursor-pointer"
          >
            <span>Comparar mi caso gratis</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Revolut Comparison Matrix */}
        <div className="rounded-[32px] overflow-hidden border border-black/[0.08] bg-white mb-10 sm:mb-14">
          {/* Header Row */}
          <div className="hidden md:grid grid-cols-12 border-b border-black/[0.08] text-xs font-semibold uppercase tracking-[0.06em]">
            <div className="col-span-4 px-7 py-5 text-[#75808A] bg-[#F7F7F7]">
              Aspecto clave
            </div>
            <div className="col-span-4 px-7 py-5 text-[#75808A] bg-[#F7F7F7]">
              Ventanilla tradicional
            </div>
            <div className="col-span-4 px-7 py-5 bg-[#191C1F] text-white">
              Next Connection Group
            </div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-black/[0.07]">
            {comparisonRows.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-12 items-stretch"
              >
                <div className="md:col-span-4 px-6 sm:px-7 py-5 sm:py-6 flex items-center bg-white">
                  <span className="font-display text-sm sm:text-[15px] font-bold text-[#191C1F]">
                    {row.aspect}
                  </span>
                </div>

                <div className="md:col-span-4 px-6 sm:px-7 pb-4 md:py-6 flex items-start gap-3 text-sm text-[#6B7680] bg-white">
                  <span className="w-5 h-5 rounded-full bg-[#F4F5F7] text-[#8B95A1] flex items-center justify-center shrink-0 mt-0.5">
                    <Minus className="w-3 h-3 stroke-[2.5]" />
                  </span>
                  <span>{row.traditional}</span>
                </div>

                <div className="md:col-span-4 px-6 sm:px-7 py-5 md:py-6 flex items-start gap-3 text-sm text-white bg-[#191C1F] border-t md:border-t-0 border-white/10">
                  <span className="w-5 h-5 rounded-full bg-[#0075EB] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                  <span className="font-medium leading-relaxed">{row.nextConnection}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Clean Bento Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {[
            {
              number: "01",
              title: "Asesoría 100% imparcial",
              desc: "No estamos atados a una sola marca. Buscamos la opción real que más te convenga en cobertura y tasa.",
            },
            {
              number: "02",
              title: "Negociación por volumen",
              desc: "Al canalizar miles de solicitudes y pólizas, conseguimos primas y condiciones preferenciales exclusivas.",
            },
            {
              number: "03",
              title: "Respuesta en menos de 24h",
              desc: "Radicamos directamente con ejecutivos corporativos para agilizar tus desembolsos y emisiones.",
            },
          ].map((pillar) => (
            <div
              key={pillar.number}
              className="p-7 sm:p-8 rounded-[28px] bg-[#F4F5F7] space-y-3"
            >
              <span className="text-xs font-bold text-[#75808A]">{pillar.number}</span>
              <h3 className="font-display text-lg sm:text-xl font-extrabold tracking-[-0.02em] text-[#191C1F]">
                {pillar.title}
              </h3>
              <p className="text-sm text-[#505A63] leading-relaxed">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
