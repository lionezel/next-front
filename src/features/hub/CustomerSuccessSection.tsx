"use client";

import React from "react";
import { Star } from "lucide-react";

export default function CustomerSuccessSection() {
  const testimonials = [
    {
      name: "Carlos Mario Restrepo",
      role: "Empresario Sector Textil • Medellín",
      category: "Crédito Comercial & PyME",
      rating: 5,
      content:
        "Necesitábamos capital de trabajo urgente para una orden de producción grande. Los bancos tradicionales nos pedían semanas de papeles. Con Next Connection Group estructuramos el expediente y obtuvimos $65M COP desembolsados en menos de 24 horas a una tasa excelente.",
      result: "Desembolso en 24h • $65M COP",
    },
    {
      name: "Dra. Valentina Morales",
      role: "Médica Especialista",
      category: "Póliza de Salud & Vida",
      rating: 5,
      content:
        "Compararon por mí más de 6 opciones de salud para mi núcleo familiar. Conseguimos una póliza de alta complejidad con Sura con mejor cobertura y pagando casi un 25% menos de lo que me cotizaban de forma individual. La atención fue impecable.",
      result: "25% de ahorro • Cobertura VIP",
    },
    {
      name: "Alejandro Gómez Henao",
      role: "Gerente de Operaciones Logísticas",
      category: "Pólizas Colectivas",
      rating: 5,
      content:
        "Tuvimos un siniestro en carretera con una carga transportada. Lo que suele ser un dolor de cabeza, el equipo de Next Connection lo resolvió radicando el reclamo y gestionando la liquidación de la indemnización con la aseguradora sin complicaciones.",
      result: "Indemnización 100% gestionada",
    },
  ];

  return (
    <section className="py-20 sm:py-28 bg-[#F7F7F7] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0075EB]">
              Casos reales
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#191C1F] tracking-[-0.035em] leading-[1.06] mt-2">
              Más de 5,000 familias y empresas respaldadas.
            </h2>
          </div>

          <div className="flex items-center gap-3 px-5 py-3 rounded-full bg-white border border-black/[0.06]">
            <div className="flex items-center gap-0.5 text-[#191C1F]">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-[#191C1F] text-[#191C1F]" />
              ))}
            </div>
            <span className="text-xs font-bold text-[#191C1F]">4.9 / 5.0</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {testimonials.map((item, idx) => (
            <div
              key={idx}
              className="p-7 sm:p-8 rounded-[30px] bg-white border border-black/[0.06] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-15px_rgba(25,28,31,0.08)]"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#191C1F] bg-[#F4F5F7] px-3 py-1 rounded-full">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-0.5 text-[#191C1F]">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#191C1F] text-[#191C1F]" />
                    ))}
                  </div>
                </div>

                <p className="text-sm sm:text-[15px] text-[#353C42] leading-relaxed">
                  “{item.content}”
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-black/[0.06] space-y-3">
                <span className="inline-block text-xs font-semibold text-[#0075EB] bg-[#F0F7FF] px-3 py-1 rounded-full">
                  {item.result}
                </span>

                <div>
                  <h4 className="font-display text-sm font-bold text-[#191C1F]">
                    {item.name}
                  </h4>
                  <p className="text-xs text-[#75808A] mt-0.5">
                    {item.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
