"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/src/context/AuthContext";
import {
  MapPin,
  Bell,
  Search,
  Zap,
  Calendar,
  ChevronRight,
  ShieldCheck,
  Percent,
  Clock,
  Compass,
  ArrowRight,
  User,
  Sparkles,
  CheckCircle2,
  FileText,
  Layers,
  Banknote,
  Award,
} from "lucide-react";
import { VerticalKey } from "@/src/types/common";
import {
  Finance3DVault,
  Insurance3DShield,
  Investment3DGrowth,
} from "@/src/components/common/Icons3D";
import NextGrowthScrollSection from "./NextGrowthScrollSection";
import LuloStyleScrollExperience from "./LuloStyleScrollExperience";
import ScrollShowcaseSection from "./ScrollShowcaseSection";

interface ModernAppHomeProps {
  onSelectVertical?: (vertical: VerticalKey | any) => void;
  onBookAppointment?: (specialty?: string) => void;
}

export default function ModernAppHome({
  onSelectVertical,
  onBookAppointment,
}: ModernAppHomeProps) {
  const { user } = useAuth();
  const [activeSlide, setActiveSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const slides = [
    {
      badge: "Planificación & Blindaje Patrimonial",
      title: "Somos expertos en planificación financiera,",
      highlight: "blindaje y protección de tu patrimonio.",
      subfeatures: [
        "Acceso estratégico a capital de trabajo, liquidez y factoring con +35 entidades",
        "Acompañamiento especializado, diagnóstico ágil y 0% pagos anticipados",
      ],
      primaryCta: "Conocer Soluciones",
      secondaryCta: "Agendar Asesoría",
      bgGradient: "from-sky-500 via-sky-600 to-blue-700",
      accentColor: "text-sky-200",
      image: "/assets/avatar-advisor-next.png?v=20261112",
      isDisneyAvatar: true,
      vertical: "credito" as VerticalKey,
    },
    {
      badge: "Seguros 360° Todo Riesgo",
      title: "¿Protección para tu auto, empresa o familia?",
      highlight: "Ahorra hasta un 50% con 35 aseguradoras.",
      subfeatures: [
        "Pólizas de salud, socios, vida, autos y cumplimiento empresarial",
        "Atención médica preferencial y asistencia 24/7 sin fricciones",
      ],
      primaryCta: "Cotizar Póliza",
      secondaryCta: "Hablar con Asesor",
      bgGradient: "from-sky-600 via-blue-600 to-indigo-700",
      accentColor: "text-cyan-200",
      image: "https://images.unsplash.com/photo-1450133064473-71024230f91b?w=600&auto=format&fit=crop&q=80",
      vertical: "seguros" as VerticalKey,
    },
    {
      badge: "Inversiones de Alto Rendimiento",
      title: "Haz crecer tus excedentes con seguridad.",
      highlight: "Rentabilidades anuales según el fondo.",
      subfeatures: [
        "Custodia fiduciaria vigilada y respaldo legal garantizado",
        "Abono periódico de rendimientos y diversificación inteligente",
      ],
      primaryCta: "Simular Inversión",
      secondaryCta: "Agendar Cita VIP",
      bgGradient: "from-blue-600 via-sky-600 to-cyan-700",
      accentColor: "text-sky-200",
      image: "https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?w=600&auto=format&fit=crop&q=80",
      vertical: "inversiones" as VerticalKey,
    },
  ];

  const currentSlide = slides[activeSlide];

  const handleServiceClick = (vertical: any) => {
    if (onSelectVertical) {
      onSelectVertical(vertical);
    } else {
      window.dispatchEvent(
        new CustomEvent("open-vertical-modal", { detail: { vertical } })
      );
    }
  };

  const handleBookingClick = (specialty?: string) => {
    if (onBookAppointment) {
      onBookAppointment(specialty);
    } else {
      const el = document.getElementById("agenda-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-0 font-sans text-slate-800">
      {/* Keyframe Animations */}
      <style>{`
        @keyframes nextAvatarFloat {
          0%, 100% {
            transform: translateY(0px) rotate(0deg) scale(1);
            filter: drop-shadow(0 16px 28px rgba(2, 132, 199, 0.45));
          }
          33% {
            transform: translateY(-9px) rotate(-1deg) scale(1.018);
            filter: drop-shadow(0 24px 38px rgba(56, 189, 248, 0.55));
          }
          66% {
            transform: translateY(-14px) rotate(1.2deg) scale(1.028);
            filter: drop-shadow(0 30px 45px rgba(2, 132, 199, 0.65));
          }
        }
        @keyframes nextAvatarAura {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.95);
          }
          50% {
            opacity: 0.7;
            transform: scale(1.15);
          }
        }
        @keyframes nextBadgeBounce {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        .anim-avatar {
          animation: nextAvatarFloat 5s ease-in-out infinite;
          will-change: transform, filter;
        }
        .anim-avatar-aura {
          animation: nextAvatarAura 4s ease-in-out infinite;
          will-change: transform, opacity;
        }
        .anim-badge-float {
          animation: nextBadgeBounce 3.5s ease-in-out infinite;
        }
      `}</style>

      {/* 1. TOP HEADER APP-BAR: Minimalista & Elegante */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center shrink-0 shadow-2xs">
            <MapPin className="w-4 h-4 text-sky-500" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-xs font-bold text-slate-900 tracking-tight">
              <span className="truncate">Medellín, Colombia</span>
              <span className="text-[10px] text-sky-500">▾</span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">
              NEXT Connection Group • Ecosistema Financiero 360°
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Notification Bell */}
          <Link
            href="/portal"
            className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-sky-300 flex items-center justify-center text-slate-600 hover:text-sky-600 transition-colors relative shadow-2xs"
            title="Notificaciones"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sky-500 ring-2 ring-white" />
          </Link>

          {/* User Portal Pill */}
          {user ? (
            <Link
              href="/portal"
              className="h-9 px-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-xs"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "Usuario"}
                  className="w-5 h-5 rounded-full object-cover ring-1 ring-sky-400"
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-sky-500 text-white flex items-center justify-center text-[10px] font-bold">
                  {user.displayName
                    ? user.displayName.charAt(0).toUpperCase()
                    : user.email?.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="hidden sm:inline max-w-[90px] truncate">
                {user.displayName?.split(" ")[0] || "Mi Portal"}
              </span>
            </Link>
          ) : (
            <Link
              href="/portal/login"
              className="h-9 px-3.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-sky-500/20 active:scale-95"
            >
              <User className="w-3.5 h-3.5 text-white" />
              <span className="hidden sm:inline">Mi Portal</span>
            </Link>
          )}
        </div>
      </div>

      {/* 2. BARRA DE BÚSQUEDA RÁPIDA (Limpia y cómoda) */}
      <div className="relative mb-6">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-sky-500 absolute left-4 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar crédito empresarial, factoring, pólizas de seguros o inversiones..."
            className="w-full h-11 pl-11 pr-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-sky-300 focus:border-sky-500 focus:ring-3 focus:ring-sky-100 focus:outline-none text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 transition-all"
          />
        </div>
      </div>

      {/* 3. HERO BANNER: Músculo Financiero, Limpio & Sin Ruido Visual */}
      <div className="mb-8">
        <div
          className={`relative rounded-3xl overflow-hidden bg-gradient-to-br ${currentSlide.bgGradient} text-white shadow-xl shadow-sky-900/15 px-5 pt-6 pb-5 sm:p-8 transition-all duration-500 border border-sky-400/30`}
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-sky-300/20 blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-blue-400/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 items-center">
            {/* Visual Image: Avatar 3D Asesora (Top centered & refined on Mobile, Right on Desktop) */}
            <div className="order-1 md:order-2 md:col-span-5 flex justify-center md:justify-end items-end relative md:min-h-[220px]">
              {(currentSlide as any).isDisneyAvatar ? (
                <div className="relative flex flex-col items-center">
                  <div className="absolute top-2 md:-top-6 w-40 h-40 md:w-64 md:h-64 rounded-full bg-cyan-200/30 blur-2xl pointer-events-none anim-avatar-aura" />

                  <img
                    src={currentSlide.image}
                    alt="Asesora NEXT 3D"
                    className="w-36 sm:w-44 md:w-64 lg:w-72 h-auto object-contain anim-avatar select-none pointer-events-none relative z-10 [mask-image:linear-gradient(to_bottom,black_82%,transparent_100%)] md:[mask-image:none] md:-mb-6 lg:-mb-8 transition-transform duration-500"
                  />

                  {/* Trust Pill Badge */}
                  <div className="relative -mt-3 md:mt-0 md:absolute md:bottom-1 md:left-1/2 md:-translate-x-1/2 z-20 text-[10px] text-white font-bold bg-slate-950/65 md:bg-slate-900/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 shadow-lg flex items-center justify-center gap-1.5 whitespace-nowrap anim-badge-float">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Asesora VIP • Blindaje Patrimonial</span>
                  </div>
                </div>
              ) : (
                <div className="relative w-full max-w-[300px] md:w-64 h-40 md:h-48 rounded-2xl overflow-hidden border border-white/25 shadow-xl shadow-sky-950/25">
                  <img
                    src={currentSlide.image}
                    alt={currentSlide.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-sky-950/70 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 text-[10px] text-white font-semibold bg-sky-950/55 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20 flex items-center gap-1.5">
                    <Award className="w-3 h-3 text-cyan-300" />
                    <span>Acompañamiento 100% digital</span>
                  </div>
                </div>
              )}
            </div>

            {/* Text Content (Centered & structured on Mobile, Left on Desktop) */}
            <div className="order-2 md:order-1 md:col-span-7 space-y-3.5 text-center md:text-left">
              <div className="flex justify-center md:justify-start">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/25 shadow-xs">
                  <Sparkles className="w-3 h-3 text-cyan-200" />
                  {currentSlide.badge}
                </span>
              </div>

              <h1 className="text-[22px] sm:text-2xl lg:text-3xl font-black text-white leading-[1.15] tracking-tight drop-shadow-xs">
                {currentSlide.title}{" "}
                <span className={currentSlide.accentColor}>
                  {currentSlide.highlight}
                </span>
              </h1>

              <div className="space-y-2 bg-white/10 md:bg-transparent border border-white/15 md:border-0 rounded-2xl p-3.5 md:p-0 md:pt-1 text-left backdrop-blur-xs md:backdrop-blur-none">
                {currentSlide.subfeatures.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-sky-50 font-medium leading-snug">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-200 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              {/* Action Buttons: Clean 2-col row on Mobile, inline flex on Desktop */}
              <div className="grid grid-cols-2 md:flex md:flex-wrap items-center gap-2.5 pt-1">
                <button
                  onClick={() => handleServiceClick(currentSlide.vertical)}
                  className="h-11 md:h-10 px-3 sm:px-5 rounded-full bg-white hover:bg-sky-50 text-sky-950 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-md shadow-sky-950/20 transition-transform active:scale-95 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-600 fill-sky-500 shrink-0" />
                  <span className="truncate">{currentSlide.primaryCta}</span>
                </button>

                <button
                  onClick={() => handleBookingClick(currentSlide.vertical)}
                  className="h-11 md:h-10 px-3 sm:px-4 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 backdrop-blur-md text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-200 shrink-0" />
                  <span className="truncate">{currentSlide.secondaryCta}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Dots Pagination */}
          <div className="flex items-center justify-center gap-1.5 pt-5 relative z-10">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeSlide === idx
                    ? "w-6 bg-white"
                    : "w-1.5 bg-white/30 hover:bg-white/60"
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 4. FRANJA DE CONFIANZA & MÚSCULO FINANCIERO (Inspirado en Bancóldex y Lulo Bank) */}
      <div className="mb-8 p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center divide-y md:divide-y-0 md:divide-x divide-slate-100">
          <div className="flex flex-col items-center gap-1 p-2">
            <div className="w-9 h-9 rounded-full bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-sky-500" />
            </div>
            <span className="text-xs font-bold text-slate-900">0% Cobros Anticipados</span>
            <span className="text-[10px] text-slate-400">Estudio y asesoría sin costo previo</span>
          </div>

          <div className="flex flex-col items-center gap-1 p-2 pt-3 md:pt-2">
            <div className="w-9 h-9 rounded-full bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center">
              <Compass className="w-4 h-4 text-sky-500" />
            </div>
            <span className="text-xs font-bold text-slate-900">+35 Entidades Aliadas</span>
            <span className="text-[10px] text-slate-400">Bancos, cooperativas y aseguradoras</span>
          </div>

          <div className="flex flex-col items-center gap-1 p-2 pt-3 md:pt-2">
            <div className="w-9 h-9 rounded-full bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center">
              <Clock className="w-4 h-4 text-sky-500" />
            </div>
            <span className="text-xs font-bold text-slate-900">Viabilidad en 24h</span>
            <span className="text-[10px] text-slate-400">Diagnóstico financiero express</span>
          </div>

          <div className="flex flex-col items-center gap-1 p-2 pt-3 md:pt-2">
            <div className="w-9 h-9 rounded-full bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center">
              <Percent className="w-4 h-4 text-sky-500" />
            </div>
            <span className="text-xs font-bold text-slate-900">Tasas Preferenciales</span>
            <span className="text-[10px] text-slate-400">Convenios y garantías institucionales</span>
          </div>
        </div>
      </div>

      {/* 5. SERVICIOS PRINCIPALES: FINANZAS, SEGUROS E INVERSIONES (3 Tarjetas Simétricas & Limpias) */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Servicios Principales
            </h2>
            <p className="text-xs text-slate-500">
              Soluciones integrales de finanzas, protección patrimonial e inversiones
            </p>
          </div>
          <button
            onClick={() => handleServiceClick("credito")}
            className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-0.5 transition-colors cursor-pointer"
          >
            <span>Ver todo</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3 Balanced Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {/* Card 1: Finanzas */}
          <button
            type="button"
            onClick={() => handleServiceClick("credito")}
            className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 hover:border-sky-300 hover:shadow-xl hover:shadow-sky-500/10 transition-all text-left flex flex-col justify-between relative overflow-hidden group cursor-pointer min-h-[250px] sm:min-h-[280px]"
          >
            <div className="space-y-2 z-10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-100">
                Tasas competitivas del mercado
              </span>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight group-hover:text-sky-600 transition-colors">
                Finanzas
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
                Créditos para personas naturales y jurídicas con las mejores tasas: compra de cartera, capital de trabajo, cupos rotativos, créditos de vehículo, hipotecarios, confirming y factoring.
              </p>
            </div>

            <div className="flex items-end justify-between mt-5 z-10">
              <span className="text-xs font-bold text-sky-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                <span>Ver soluciones</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
              <div className="transition-transform duration-500 group-hover:scale-105 group-hover:rotate-2">
                <Finance3DVault width={120} height={95} />
              </div>
            </div>

            {/* Ambient Backlight */}
            <div className="absolute right-0 bottom-0 w-44 h-44 rounded-full bg-sky-100/40 blur-3xl pointer-events-none" />
          </button>

          {/* Card 2: Seguros */}
          <button
            type="button"
            onClick={() => handleServiceClick("seguros")}
            className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-500/10 transition-all text-left flex flex-col justify-between relative overflow-hidden group cursor-pointer min-h-[250px] sm:min-h-[280px]"
          >
            <div className="space-y-2 z-10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-100">
                Ahorro hasta un 50% en pólizas actuales
              </span>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight group-hover:text-teal-600 transition-colors">
                Seguros
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
                Nos especializamos en pólizas de salud, jubilación, educativas, pólizas de socios, pólizas de vehículos y blindaje empresarial integral.
              </p>
            </div>

            <div className="flex items-end justify-between mt-5 z-10">
              <span className="text-xs font-bold text-teal-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                <span>Ver coberturas</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
              <div className="transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-2">
                <Insurance3DShield width={105} height={95} />
              </div>
            </div>

            {/* Ambient Backlight */}
            <div className="absolute right-0 bottom-0 w-44 h-44 rounded-full bg-teal-100/35 blur-3xl pointer-events-none" />
          </button>

          {/* Card 3: Inversiones */}
          <button
            type="button"
            onClick={() => handleServiceClick("inversiones")}
            className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 transition-all text-left flex flex-col justify-between relative overflow-hidden group cursor-pointer min-h-[250px] sm:min-h-[280px]"
          >
            <div className="space-y-2 z-10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                Rentabilidades anuales según el fondo
              </span>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">
                Inversiones
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
                Portafolios de alta rentabilidad, rendimiento fiduciario respaldado y estrategias de crecimiento de capital.
              </p>
            </div>

            <div className="flex items-end justify-between mt-5 z-10">
              <span className="text-xs font-bold text-indigo-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                <span>Ver portafolios</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
              <div className="transition-transform duration-500 group-hover:scale-105 group-hover:rotate-2">
                <Investment3DGrowth width={105} height={95} />
              </div>
            </div>

            {/* Ambient Backlight */}
            <div className="absolute right-0 bottom-0 w-44 h-44 rounded-full bg-indigo-100/35 blur-3xl pointer-events-none" />
          </button>
        </div>
      </div>

      {/* 6. TRANSFORMACIÓN INDUSTRIAL 2.5D ISOMÉTRICA CONTROLADA POR SCROLL */}
      <NextGrowthScrollSection onSelectVertical={handleServiceClick} />

      {/* 7. EXPERIENCIA FULL-BLEED SCROLLYTELLING ESTILO LULO BANK (Desembolso -> Empresa Creciendo + 4 Tarjetas 3D en cascada + Órbita Ecosistema) */}
      <LuloStyleScrollExperience onSelectVertical={handleServiceClick} />

      {/* 8. ECOSISTEMA SCROLLYTELLING INTERACTIVO (Finanzas, Seguros, Inversiones) */}
      <ScrollShowcaseSection onSelectVertical={handleServiceClick} />

      {/* 9. CÓMO FUNCIONA: 3 PASOS ÁGILES & TRANSPARENTES */}
      <div className="my-12 p-6 sm:p-8 rounded-3xl bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="max-w-xl mb-6">
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 bg-sky-950/80 px-2.5 py-0.5 rounded-full border border-sky-800">
              Proceso 100% Digital
            </span>
            <h3 className="text-lg sm:text-xl font-black text-white tracking-tight mt-2">
              ¿Cómo acceder a tus soluciones en NEXT?
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Sin filas, sin costos ocultos y con la agilidad que requiere tu negocio o patrimonio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-sky-400/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xs mb-3 border border-sky-500/30">
                  01
                </div>
                <h4 className="text-sm font-bold text-white mb-1">
                  Solicitud Express
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Completa tu solicitud en 2 minutos con datos básicos, sin trámites notariales ni papeleos iniciales.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-sky-400/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xs mb-3 border border-sky-500/30">
                  02
                </div>
                <h4 className="text-sm font-bold text-white mb-1">
                  Diagnóstico Multientidad
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Comparamos tu perfil en más de 35 bancos y aseguradoras para presentarte la mejor tasa o cobertura del mercado.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-sky-400/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs mb-3 border border-emerald-500/30">
                  03
                </div>
                <h4 className="text-sm font-bold text-white mb-1">
                  Aprobación & Desembolso
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Aprobación en tiempo récord con desembolso directo a tu cuenta bancaria o emisión inmediata de tu póliza.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}