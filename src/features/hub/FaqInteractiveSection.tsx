"use client";

import React, { useState } from "react";
import { Plus, Minus, ArrowRight } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
  tag: string;
}

export default function FaqInteractiveSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FaqItem[] = [
    {
      tag: "Costos y tarifas",
      question: "¿La asesoría patrimonial o el estudio de crédito tienen algún costo?",
      answer:
        "No. Todas nuestras asesorías financieras, comparativas de seguros y estudios de viabilidad son 100% personalizadas y sin ningún costo para ti. Nuestros honorarios son asumidos directamente por las entidades aseguradoras y financieras aliadas bajo convenios institucionales, garantizando que tú siempre recibas la tarifa directa más baja o preferencial.",
    },
    {
      tag: "Comparación",
      question: "¿Por qué contratar un seguro o crédito con Next Connection Group y no directo en ventanilla?",
      answer:
        "Porque en una sucursal tradicional te ofrecerán únicamente el producto exclusivo de esa entidad. En Next Connection Group comparamos más de 35 compañías en tiempo real, adaptando la póliza o crédito a tu capacidad exacta. Además, tienes a un asesor personal permanente que te defiende y acompaña en caso de reclamaciones o siniestros.",
    },
    {
      tag: "Siniestros y reclamaciones",
      question: "¿Qué pasa si ocurre un siniestro o necesito cobrar mi póliza?",
      answer:
        "Ese es nuestro mayor valor agregado: no te dejamos solo en los momentos difíciles. Nuestro departamento de operaciones y siniestros se encarga de radicar la documentación, hacer seguimiento ante la aseguradora y velar por el cumplimiento de los tiempos de indemnización y coberturas pactadas.",
    },
    {
      tag: "Tiempos de respuesta",
      question: "¿Cuánto tarda el proceso de aprobación y desembolso de un crédito o emisión de póliza?",
      answer:
        "Gracias a nuestra integración digital con las entidades, las pólizas de vehículos, salud y vida pueden emitirse en el mismo día hábil. En créditos de libre inversión y libranza, la respuesta de pre-aprobación toma minutos y el desembolso a tu cuenta bancaria se completa en 24 horas hábiles tras la firma digital.",
    },
    {
      tag: "Respaldo y cobertura",
      question: "¿Qué compañías aseguradoras y entidades financieras respaldan sus servicios?",
      answer:
        "Trabajamos con más de 35 aseguradoras y corporaciones financieras vigiladas a nivel nacional e internacional, entre ellas: Sura, Seguros Bolívar, Allianz, AXA Colpatria, Mapfre, Seguros del Estado, MetLife, Pan-American Life, Chubb, Bancolombia, Banco de Bogotá y cooperativas aliadas.",
    },
    {
      tag: "Modalidades de atención",
      question: "¿Cómo puedo acceder a la asesoría y dónde están ubicados?",
      answer:
        "Ofrecemos doble modalidad según tu comodidad: 100% digital a nivel nacional a través de videollamadas 1 a 1 por Microsoft Teams, o presencial en nuestras sedes corporativas en Medellín y Bogotá. Puedes agendar tu horario exacto en nuestro centro de reservas en tiempo real.",
    },
  ];

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleBookClick = () => {
    const el = document.getElementById("agenda-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="py-20 sm:py-28 bg-white relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Revolut Minimal Header */}
        <div className="mb-12 sm:mb-14">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0075EB]">
            Preguntas frecuentes
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#191C1F] tracking-[-0.035em] leading-[1.06] mt-2">
            Todo claro, sin letra pequeña.
          </h2>
        </div>

        {/* Clean Hairline Accordion */}
        <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className="py-5 sm:py-6">
                <button
                  type="button"
                  onClick={() => handleToggle(idx)}
                  className="w-full flex items-center justify-between text-left gap-6 cursor-pointer group"
                >
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#75808A] block mb-1">
                      {faq.tag}
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#191C1F] group-hover:text-[#0075EB] transition-colors">
                      {faq.question}
                    </h3>
                  </div>

                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isOpen
                        ? "bg-[#191C1F] text-white"
                        : "bg-[#F4F5F7] text-[#191C1F] group-hover:bg-[#E8EAEE]"
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="pt-4 pr-12 text-sm sm:text-[15px] text-[#505A63] leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Clean Revolut Bottom CTA */}
        <div className="mt-12 p-7 sm:p-9 rounded-[28px] bg-[#F4F5F7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#191C1F] tracking-[-0.02em]">
              ¿Tienes un caso particular?
            </h3>
            <p className="text-sm text-[#505A63] mt-1">
              Habla directamente con un especialista patrimonial sin costo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleBookClick}
              className="revolut-pill-dark px-6 py-3 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Agendar asesoría</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="https://wa.me/573127794344?text=Hola,%20deseo%20una%20asesoria%20personalizada%20con%20Next%20Connection%20Group"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-full bg-white text-[#191C1F] hover:bg-[#EAECEF] border border-black/[0.08] text-sm font-semibold transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
