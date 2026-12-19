"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Landmark,
  Layers,
  ShieldCheck,
  Network,
  BarChart3,
  Briefcase,
  Target,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { VerticalKey } from "@/src/types/common";

interface ModernAppHomeProps {
  onSelectVertical?: (vertical: VerticalKey | any) => void;
  onBookAppointment?: (specialty?: string) => void;
}

export default function ModernAppHome({
  onSelectVertical,
}: ModernAppHomeProps) {
  const handleServiceClick = (vertical: VerticalKey) => {
    if (onSelectVertical) {
      onSelectVertical(vertical);
    } else {
      window.dispatchEvent(
        new CustomEvent("open-vertical-modal", { detail: { vertical } })
      );
    }
  };

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const ecosystemPillars = [
    { label: "Estrategia financiera", icon: Compass },
    { label: "Gestión patrimonial", icon: Landmark },
    { label: "Planificación financiera", icon: Layers },
    { label: "Protección patrimonial", icon: ShieldCheck },
    { label: "Conexiones estratégicas", icon: Network },
  ];

  return (
    <div className="w-full bg-white text-[#111827] overflow-x-clip">
      {/* ============================================================== */}
      {/* SECTION 02 — HERO (ART-DIRECTED 2-COLUMN + SCULPTURAL MOCKUP)  */}
      {/* ============================================================== */}
      <section
        id="about"
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-16 lg:pt-20 pb-10 sm:pb-16 scroll-mt-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Column: Clean, Confident Display Hierarchy */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6 lg:pr-4">
            <h1 className="font-display text-[32px] sm:text-[52px] lg:text-[60px] font-extrabold tracking-[-0.035em] leading-[1.08] sm:leading-[1.04] text-[#111827]">
              Tu futuro financiero merece una{" "}
              <span className="text-[#123B68]">mejor conexión.</span>
            </h1>

            <p className="text-[15px] sm:text-[17px] text-[#64748B] leading-[1.6] max-w-[490px] font-normal">
              Descubre un enfoque más inteligente para la gestión financiera y
              patrimonial. Conectamos visión, estrategia y soluciones
              financieras para ayudarte a construir un futuro más sólido.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1 sm:pt-2">
              <button
                type="button"
                onClick={() => handleScrollTo("approach")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 min-h-[48px] rounded-xl bg-[#0B1D35] hover:bg-[#123B68] text-white text-[14px] font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-6px_rgba(18,59,104,0.35)] cursor-pointer"
              >
                <span>Descubre nuestro enfoque</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                href="/contacto"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-xl bg-white hover:bg-[#F6F8FB] border border-[#E5EAF0] hover:border-[#CBD5E1] text-[#111827] text-[14px] font-semibold transition-all"
              >
                <span>Contáctanos</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Prominent Tilted Smartphone + Layered Fintech Composition */}
          <div className="lg:col-span-6 flex items-center justify-center relative py-4 sm:py-8">
            {/* Soft Architectural Backdrop Disc */}
            <div className="absolute w-[270px] h-[270px] sm:w-[420px] sm:h-[420px] rounded-full bg-gradient-to-tr from-[#EAF1F8]/90 via-[#F6F8FB] to-white pointer-events-none" />

            {/* Thin Orbital Geometric Lines */}
            <svg
              className="absolute w-[310px] h-[310px] sm:w-[490px] sm:h-[490px] pointer-events-none"
              viewBox="0 0 490 490"
              fill="none"
            >
              <ellipse
                cx="245"
                cy="245"
                rx="225"
                ry="126"
                transform="rotate(-17 245 245)"
                stroke="#CBD5E1"
                strokeWidth="1"
              />
              <ellipse
                cx="245"
                cy="245"
                rx="195"
                ry="102"
                transform="rotate(20 245 245)"
                stroke="#DCE6F2"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <circle cx="84" cy="134" r="4.5" fill="#B99A62" />
              <circle cx="410" cy="325" r="5" fill="#123B68" opacity="0.28" />
            </svg>

            {/* Floating Angled Corporate Card (Upper Left — echoes reference's tilted card) */}
            <div className="hidden sm:flex flex-col justify-between w-40 h-24 rounded-2xl bg-gradient-to-br from-[#123B68] via-[#0F2F54] to-[#0B1D35] text-white p-4 shadow-[0_22px_40px_-12px_rgba(11,29,53,0.34)] border border-white/15 absolute left-0 lg:-left-2 top-14 z-20 -rotate-12 animate-float-gentle">
              <div className="flex items-center justify-between">
                <span className="font-display text-[10px] font-bold tracking-[0.16em] uppercase text-white/75">
                  NEXT
                </span>
                <span className="w-6 h-4 rounded-[4px] bg-gradient-to-br from-[#D6BA82] to-[#B99A62] opacity-90" />
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-wider text-white/55">
                  Planificación
                </p>
                <p className="font-display text-xs font-bold tracking-tight">
                  Patrimonial
                </p>
              </div>
            </div>

            {/* Floating Minimalist Emblem Circle (Mid Left — echoes reference's circular badge) */}
            <div className="hidden sm:flex items-center justify-center w-12 h-12 rounded-full bg-[#EAF1F8] border border-white text-[#123B68] shadow-[0_12px_24px_-6px_rgba(18,59,104,0.18)] absolute left-6 lg:left-4 bottom-28 z-20">
              <ShieldCheck className="w-5 h-5" />
            </div>

            {/* Floating White Mini Bar-Chart Card (Lower Right — echoes reference's chart pill) */}
            <div className="hidden sm:block w-36 rounded-2xl bg-white border border-[#E5EAF0] p-4 shadow-[0_20px_40px_-12px_rgba(11,29,53,0.14)] absolute right-0 lg:-right-2 bottom-14 z-20 rotate-3 animate-float-gentle-reverse">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[10px] font-semibold text-[#64748B]">
                  Horizonte
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#B99A62]" />
              </div>
              <div className="flex items-end gap-1.5 h-12">
                <span className="flex-1 h-4 rounded-t-md bg-[#EAF1F8]" />
                <span className="flex-1 h-7 rounded-t-md bg-[#C8DCF0]" />
                <span className="flex-1 h-9 rounded-t-md bg-[#285B8E]" />
                <span className="flex-1 h-12 rounded-t-md bg-[#123B68]" />
              </div>
            </div>

            {/* Prominent Realistic Smartphone Frame (265px mobile -> 318px desktop) */}
            <div className="relative z-10 w-[265px] sm:w-[318px] rounded-[42px] sm:rounded-[46px] bg-gradient-to-b from-[#162C4A] via-[#0B1D35] to-[#081527] p-[9px] sm:p-[11px] shadow-[0_32px_70px_-18px_rgba(11,29,53,0.35)] ring-1 ring-[#285B8E]/30 lg:rotate-[5deg] transition-transform duration-500 hover:rotate-[2deg]">
              <div className="rounded-[36px] bg-white overflow-hidden px-4 pt-3 pb-5">
                {/* Dynamic Island */}
                <div className="w-24 h-[18px] bg-[#0B1D35] rounded-full mx-auto mb-4 flex items-center justify-end pr-2">
                  <span className="w-2 h-2 rounded-full bg-[#1E3A5F]" />
                </div>

                {/* App Header */}
                <div className="flex items-center justify-between mb-4 px-0.5">
                  <div>
                    <p className="text-[10px] text-[#64748B] font-medium">
                      Resumen estratégico
                    </p>
                    <p className="font-display text-[15px] font-bold text-[#111827] tracking-tight">
                      Next Connection
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-[#EAF1F8] border border-[#D8E5F3] text-[#123B68] flex items-center justify-center text-[11px] font-bold">
                    NC
                  </div>
                </div>

                {/* Dark Navy Financial Overview Card */}
                <div className="rounded-2xl bg-gradient-to-br from-[#0F2644] to-[#0B1D35] text-white p-4 mb-4 relative overflow-hidden shadow-md">
                  <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-[#285B8E]/35 blur-xl" />
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase tracking-[0.12em] text-white/60 font-semibold">
                      Visión Patrimonial
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B99A62]" />
                  </div>
                  <p className="font-display text-[17px] font-bold tracking-tight leading-snug">
                    Estructura Integrada
                  </p>
                  <p className="text-[11px] text-white/65 mt-0.5">
                    Estrategia, liquidez y protección
                  </p>

                  {/* Conceptual Allocation Segments */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex gap-1 h-1.5 rounded-full overflow-hidden">
                      <span className="w-[46%] bg-[#4B83B8] rounded-full" />
                      <span className="w-[34%] bg-[#285B8E] rounded-full" />
                      <span className="w-[20%] bg-[#B99A62] rounded-full" />
                    </div>
                    <div className="flex items-center justify-between text-[9px] text-white/50">
                      <span>Estrategia</span>
                      <span>Protección</span>
                      <span>Crecimiento</span>
                    </div>
                  </div>
                </div>

                {/* 4 Clean Circular Action Pills */}
                <div className="grid grid-cols-4 gap-2 mb-4 text-center">
                  {[
                    { label: "Estrategia", icon: Compass },
                    { label: "Liquidez", icon: BarChart3 },
                    { label: "Blindaje", icon: ShieldCheck },
                    { label: "Metas", icon: Target },
                  ].map((act) => {
                    const Icon = act.icon;
                    return (
                      <div key={act.label} className="flex flex-col items-center gap-1.5">
                        <span className="w-10 h-10 rounded-full bg-[#F6F8FB] border border-[#E5EAF0] text-[#123B68] flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-[9.5px] font-medium text-[#64748B]">
                          {act.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Minimalist Conceptual Activity List */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-0.5 pb-0.5">
                    <span className="text-[11px] font-bold text-[#111827]">
                      Pilares activos
                    </span>
                    <span className="text-[10px] font-semibold text-[#285B8E]">
                      En curso
                    </span>
                  </div>

                  {[
                    {
                      title: "Planificación financiera",
                      sub: "Hoja de ruta a largo plazo",
                      bar: "w-4/5",
                    },
                    {
                      title: "Protección patrimonial",
                      sub: "Respaldo estructurado",
                      bar: "w-3/4",
                    },
                    {
                      title: "Metas estratégicas",
                      sub: "Seguimiento continuo",
                      bar: "w-2/3",
                    },
                  ].map((row) => (
                    <div
                      key={row.title}
                      className="p-2.5 rounded-xl bg-[#F6F8FB] border border-[#E5EAF0]/80"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#111827]">
                          {row.title}
                        </span>
                        <Check className="w-3 h-3 text-[#123B68]" />
                      </div>
                      <p className="text-[9.5px] text-[#64748B] mt-0.5">
                        {row.sub}
                      </p>
                      <div className="w-full h-1 bg-[#E5EAF0] rounded-full mt-2 overflow-hidden">
                        <div className={`${row.bar} h-full bg-[#123B68] rounded-full`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 03 — TRUST & FINANCIAL ECOSYSTEM (CLEAN WHITE CANVAS)  */}
      {/* ============================================================== */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 border-t border-[#E5EAF0]/70">
        <p className="text-center font-display text-[11px] sm:text-[13px] font-semibold uppercase tracking-[0.14em] text-[#64748B] mb-6 sm:mb-7">
          Visión financiera · Confianza a largo plazo
        </p>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center lg:justify-between gap-3 sm:gap-x-8 sm:gap-y-4">
          {ecosystemPillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={`flex items-center justify-center sm:justify-start gap-2 py-2 px-3 sm:p-0 rounded-xl bg-[#F6F8FB] sm:bg-transparent text-[#111827]/85 ${
                  idx === ecosystemPillars.length - 1 ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <Icon className="w-4 h-4 text-[#123B68] shrink-0" />
                <span className="font-display text-xs sm:text-sm font-bold tracking-tight text-[#111827]">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 04 — OUR SOLUTIONS (HIGH-CRAFT 2x2 CHECKERBOARD GRID)  */}
      {/* ============================================================== */}
      <section
        id="solutions"
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-20 sm:pb-28 scroll-mt-24"
      >
        {/* Reference-Faithful Asymmetric Header */}
        <div className="flex flex-col md:flex-row md:items-center gap-5 md:gap-10 mb-12">
          <div className="shrink-0">
            <span className="inline-block px-4 py-1.5 rounded-xl bg-[#EAF1F8] text-[#123B68] font-display text-xl sm:text-2xl font-extrabold tracking-[-0.02em]">
              Soluciones
            </span>
          </div>
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-display text-2xl sm:text-[32px] font-extrabold tracking-[-0.03em] leading-[1.12] text-[#111827]">
              Todo lo que necesitas para avanzar.
            </h2>
            <p className="text-sm sm:text-[15px] text-[#64748B] leading-relaxed">
              Un enfoque integrado para la gestión financiera, diseñado en torno
              a tus metas y tu futuro.
            </p>
          </div>
        </div>

        {/* 2x2 Checkerboard Grid: White / Deep Navy / Deep Navy / White */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
          {/* CARD 01 — FINANCIAL STRATEGY (LIGHT) */}
          <div
            onClick={() => handleServiceClick("credito")}
            className="ncg-card-light p-6 sm:p-9 sm:min-h-[320px] cursor-pointer group flex items-stretch"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center w-full">
              <div className="sm:col-span-7 flex flex-col justify-between h-full space-y-6">
                <div className="space-y-3.5">
                  <h3 className="font-display text-[22px] sm:text-2xl font-bold leading-[1.3] text-[#111827]">
                    <span className="bg-[#EAF1F8] text-[#123B68] px-2.5 py-0.5 rounded-lg box-decoration-clone">
                      Construye tu estrategia financiera
                    </span>
                  </h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    Crea una dirección financiera clara alineada con tus
                    objetivos y tu visión a largo plazo.
                  </p>
                </div>

                <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#111827]">
                  <span className="w-9 h-9 rounded-full bg-[#0B1D35] text-white flex items-center justify-center group-hover:bg-[#123B68] group-hover:translate-x-0.5 transition-all">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                  <span>Conocer más</span>
                </div>
              </div>

              {/* Dual Overlapping Minimalist Strategy Cards (Echoes Reference Card 1) */}
              <div className="sm:col-span-5 flex items-center justify-center relative py-2">
                <div className="relative w-44 h-40">
                  {/* Back Card */}
                  <div className="w-24 h-32 rounded-2xl bg-white border border-[#E5EAF0] shadow-md p-3 absolute left-1 top-5 -rotate-6 flex flex-col justify-between">
                    <span className="w-7 h-7 rounded-full bg-[#EAF1F8] text-[#123B68] flex items-center justify-center">
                      <Compass className="w-3.5 h-3.5" />
                    </span>
                    <div className="space-y-1.5">
                      <div className="h-1.5 w-12 rounded-full bg-[#123B68]/25" />
                      <div className="h-1.5 w-8 rounded-full bg-[#E5EAF0]" />
                    </div>
                  </div>
                  {/* Front Card */}
                  <div className="w-24 h-32 rounded-2xl bg-[#F6F8FB] border border-[#DCE5F0] shadow-lg p-3 absolute right-1 top-2 rotate-6 flex flex-col justify-between">
                    <div className="flex justify-between items-center">
                      <span className="w-7 h-7 rounded-full bg-[#123B68] text-white flex items-center justify-center">
                        <BarChart3 className="w-3.5 h-3.5" />
                      </span>
                      <span className="w-2 h-2 rounded-full bg-[#B99A62]" />
                    </div>
                    <div className="flex items-end gap-1 h-10">
                      <span className="flex-1 h-4 rounded-t bg-[#CBD7E6]" />
                      <span className="flex-1 h-7 rounded-t bg-[#285B8E]" />
                      <span className="flex-1 h-10 rounded-t bg-[#123B68]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CARD 02 — LIQUIDITY MANAGEMENT (DEEP NAVY) */}
          <div
            onClick={() => handleServiceClick("credito")}
            className="ncg-card-navy p-6 sm:p-9 text-white sm:min-h-[320px] cursor-pointer group flex items-stretch"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center w-full">
              <div className="sm:col-span-7 flex flex-col justify-between h-full space-y-6">
                <div className="space-y-3.5">
                  <h3 className="font-display text-[22px] sm:text-2xl font-bold leading-[1.3] text-white">
                    <span className="bg-white text-[#0B1D35] px-2.5 py-0.5 rounded-lg box-decoration-clone">
                      Haz que tus recursos trabajen mejor
                    </span>
                  </h3>
                  <p className="text-sm text-white/70 leading-relaxed">
                    Explora soluciones financieras diseñadas para respaldar la
                    gestión de liquidez y la flexibilidad financiera.
                  </p>
                </div>

                <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-white">
                  <span className="w-9 h-9 rounded-full bg-white text-[#0B1D35] flex items-center justify-center group-hover:translate-x-0.5 transition-all">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                  <span>Conocer más</span>
                </div>
              </div>

              {/* Floating Tilted White Liquidity Panel (Echoes Reference Card 2) */}
              <div className="sm:col-span-5 flex items-center justify-center relative py-2">
                <div className="relative w-full max-w-[190px]">
                  <span className="w-8 h-8 rounded-full bg-[#EAF1F8] text-[#123B68] flex items-center justify-center shadow-md absolute -top-3 -right-2 z-20">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                  <div className="rounded-2xl bg-white text-[#111827] p-4 space-y-2.5 shadow-2xl rotate-2 group-hover:rotate-0 transition-transform duration-300">
                    {[
                      { name: "Liquidez", tag: "Activa", dot: "bg-[#123B68]" },
                      { name: "Capital", tag: "Estratégico", dot: "bg-[#285B8E]" },
                      { name: "Flujo", tag: "Optimizado", dot: "bg-[#B99A62]" },
                    ].map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between p-2 rounded-xl bg-[#F6F8FB] border border-[#E5EAF0]"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                          <span className="text-[11px] font-bold text-[#111827]">
                            {item.name}
                          </span>
                        </div>
                        <span className="text-[9.5px] font-medium text-[#64748B]">
                          {item.tag}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CARD 03 — PATRIMONIAL PROTECTION (DEEP NAVY) */}
          <div
            onClick={() => handleServiceClick("seguros")}
            className="ncg-card-navy p-6 sm:p-9 text-white sm:min-h-[320px] cursor-pointer group flex items-stretch"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center w-full">
              <div className="sm:col-span-7 flex flex-col justify-between h-full space-y-6">
                <div className="space-y-3.5">
                  <h3 className="font-display text-[22px] sm:text-2xl font-bold leading-[1.3] text-white">
                    <span className="bg-white text-[#0B1D35] px-2.5 py-0.5 rounded-lg box-decoration-clone">
                      Protege lo que más importa
                    </span>
                  </h3>
                  <p className="text-sm text-white/70 leading-relaxed">
                    Descubre un enfoque estructurado para proteger y fortalecer
                    tu futuro financiero y patrimonial.
                  </p>
                </div>

                <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-white">
                  <span className="w-9 h-9 rounded-full bg-white text-[#0B1D35] flex items-center justify-center group-hover:translate-x-0.5 transition-all">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                  <span>Conocer más</span>
                </div>
              </div>

              {/* Dark Glass Bar Chart + White Callout Pill (Echoes Reference Card 3) */}
              <div className="sm:col-span-5 flex items-center justify-center relative py-2">
                <div className="relative w-full max-w-[195px] pt-5">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-xl bg-white text-[#0B1D35] shadow-lg whitespace-nowrap flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#123B68]" />
                    <span className="text-[11px] font-bold">Respaldo 360°</span>
                  </div>
                  <div className="rounded-2xl bg-white/[0.06] border border-white/12 p-4 pt-6">
                    <div className="flex items-end gap-2 h-20">
                      <span className="flex-1 h-9 rounded-md bg-white/15" />
                      <span className="flex-1 h-14 rounded-md bg-[#285B8E]" />
                      <span className="flex-1 h-11 rounded-md bg-white/20" />
                      <span className="flex-1 h-20 rounded-md bg-[#4B83B8]" />
                      <span className="flex-1 h-16 rounded-md bg-[#B99A62]/85" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CARD 04 — FINANCIAL GROWTH (LIGHT) */}
          <div
            onClick={() => handleServiceClick("inversiones")}
            className="ncg-card-light p-6 sm:p-9 sm:min-h-[320px] cursor-pointer group flex items-stretch"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center w-full">
              <div className="sm:col-span-7 flex flex-col justify-between h-full space-y-6">
                <div className="space-y-3.5">
                  <h3 className="font-display text-[22px] sm:text-2xl font-bold leading-[1.3] text-[#111827]">
                    <span className="bg-[#EAF1F8] text-[#123B68] px-2.5 py-0.5 rounded-lg box-decoration-clone">
                      Avanza hacia tus metas
                    </span>
                  </h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    Construye una visión a largo plazo mediante planificación
                    financiera estratégica y decisiones informadas.
                  </p>
                </div>

                <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#111827]">
                  <span className="w-9 h-9 rounded-full bg-[#0B1D35] text-white flex items-center justify-center group-hover:bg-[#123B68] group-hover:translate-x-0.5 transition-all">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                  <span>Conocer más</span>
                </div>
              </div>

              {/* Refined Growth Curve + Circular Accent Arrow (Echoes Reference Card 4) */}
              <div className="sm:col-span-5 flex items-center justify-center relative py-2">
                <div className="relative w-full max-w-[195px] rounded-2xl bg-[#F6F8FB] border border-[#E5EAF0] p-4">
                  <span className="w-9 h-9 rounded-full bg-[#EAF1F8] border border-white text-[#123B68] flex items-center justify-center shadow-sm absolute -top-3 -right-3">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-2">
                    Proyección
                  </p>
                  <svg viewBox="0 0 160 72" className="w-full h-20" fill="none">
                    <path
                      d="M4 62 C 36 58, 54 42, 82 36 C 110 30, 128 16, 154 8"
                      stroke="#123B68"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <path
                      d="M4 62 C 36 58, 54 42, 82 36 C 110 30, 128 16, 154 8 L 154 70 L 4 70 Z"
                      fill="#EAF1F8"
                    />
                    <circle cx="154" cy="8" r="4.5" fill="#B99A62" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 05 — WHY NEXT CONNECTION (HIGH-CONTRAST DEEP NAVY)     */}
      {/* ============================================================== */}
      <section
        id="approach"
        className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 sm:pb-24 scroll-mt-24"
      >
        <div className="rounded-[28px] bg-[#0B1D35] text-white p-8 sm:p-12 lg:p-16 relative overflow-hidden">
          <div className="absolute -top-28 -right-24 w-80 h-80 rounded-full bg-[#285B8E]/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mb-14 space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-[1.5px] bg-[#B99A62]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B99A62]">
                Nuestro enfoque
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-[40px] font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
              Una forma diferente de conectar con tu futuro financiero.
            </h2>
            <p className="text-sm sm:text-base text-white/70 leading-relaxed">
              Más que soluciones financieras, creemos en construir relaciones
              basadas en la confianza, la visión estratégica y el valor a largo
              plazo.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                num: "01",
                title: "Visión estratégica",
                desc: "Cada decisión financiera comienza por comprender a fondo tus objetivos y tu horizonte.",
              },
              {
                num: "02",
                title: "Perspectiva integral",
                desc: "Conectamos tus recursos financieros con una estrategia patrimonial más amplia y coherente.",
              },
              {
                num: "03",
                title: "Relaciones a largo plazo",
                desc: "Construimos relaciones basadas en confianza, transparencia y una visión compartida del futuro.",
              },
            ].map((item) => (
              <div
                key={item.num}
                className="pt-6 border-t border-white/15 space-y-3"
              >
                <span className="font-display text-xs font-bold tracking-[0.14em] text-[#B99A62]">
                  {item.num}
                </span>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                  {item.title}
                </h3>
                <p className="text-sm text-white/65 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 07 — THE NEXT CONNECTION EXPERIENCE (3-STEP PROCESS)   */}
      {/* ============================================================== */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 sm:pb-28">
        <div className="max-w-xl mb-12 space-y-2.5">
          <h2 className="font-display text-3xl sm:text-[38px] font-extrabold tracking-[-0.035em] leading-[1.1] text-[#111827]">
            Un proceso claro, paso a paso.
          </h2>
          <p className="text-sm sm:text-base text-[#64748B]">
            Diseñado para brindarte orden, claridad y acompañamiento en cada
            etapa.
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="hidden md:block absolute top-11 left-[16%] right-[16%] h-[1px] bg-[#E5EAF0] pointer-events-none" />

          {[
            {
              step: "01",
              title: "Conectar",
              desc: "Comprendemos tus objetivos, prioridades y contexto financiero actual.",
              icon: Network,
            },
            {
              step: "02",
              title: "Estructurar",
              desc: "Desarrollamos un enfoque ordenado y alineado con tu visión financiera.",
              icon: Briefcase,
            },
            {
              step: "03",
              title: "Avanzar",
              desc: "Construimos tu próximo capítulo financiero con claridad y confianza.",
              icon: Target,
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="relative z-10 p-7 sm:p-8 rounded-[22px] bg-white border border-[#E5EAF0] shadow-[0_2px_12px_rgba(11,29,53,0.025)] hover:shadow-[0_16px_36px_-12px_rgba(11,29,53,0.08)] hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="w-10 h-10 rounded-full bg-[#EAF1F8] text-[#123B68] font-display text-sm font-extrabold flex items-center justify-center">
                    {s.step}
                  </span>
                  <Icon className="w-5 h-5 text-[#64748B]" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#111827] mb-2">
                  {s.title}
                </h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 07 — FINAL DARK NAVY CTA BANNER (LINKS TO /contacto)   */}
      {/* ============================================================== */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 sm:pb-24">
        <div className="rounded-[24px] sm:rounded-[28px] bg-[#0B1D35] text-white px-6 sm:px-12 lg:px-16 pt-8 sm:pt-14 pb-8 lg:pb-0 relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          {/* Subtle Abstract Orbital Background */}
          <svg
            className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
            viewBox="0 0 800 320"
            fill="none"
          >
            <circle cx="700" cy="60" r="190" stroke="#285B8E" strokeWidth="1" />
            <circle cx="700" cy="60" r="250" stroke="#B99A62" strokeWidth="0.7" />
          </svg>

          <div className="lg:col-span-7 space-y-4 relative z-10 lg:pb-14">
            <h2 className="font-display text-2xl sm:text-[40px] font-extrabold tracking-[-0.03em] leading-[1.1] text-white">
              Tu próximo capítulo comienza con una conexión.
            </h2>
            <p className="text-sm sm:text-base text-white/70 max-w-lg">
              Descubre una nueva perspectiva sobre tu futuro financiero.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <Link
                href="/contacto"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-xl bg-white hover:bg-[#EAF1F8] text-[#0B1D35] text-sm font-bold transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>Conectar con nosotros</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/citas"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-white text-sm font-semibold transition-colors"
              >
                <span>Agendar cita</span>
              </Link>
            </div>
          </div>

          {/* Peeking Tilted Smartphone / Card Graphic (Echoes Reference Bottom Banner) */}
          <div className="lg:col-span-5 hidden lg:flex justify-end items-end relative z-10">
            <div className="w-56 h-56 rounded-t-[32px] bg-white text-[#111827] p-5 border-[6px] border-b-0 border-[#1A3354] shadow-2xl translate-y-2 rotate-3">
              <div className="w-12 h-2.5 bg-[#0B1D35] rounded-full mx-auto mb-4" />
              <div className="rounded-xl bg-[#0B1D35] text-white p-3.5 mb-3">
                <p className="text-[9px] uppercase tracking-widest text-white/60">
                  NEXT Connection
                </p>
                <p className="font-display text-xs font-bold mt-1">
                  Asesoría Patrimonial
                </p>
              </div>
              <div className="space-y-2">
                <div className="h-2 w-4/5 rounded-full bg-[#EAF1F8]" />
                <div className="h-2 w-3/5 rounded-full bg-[#F6F8FB]" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
