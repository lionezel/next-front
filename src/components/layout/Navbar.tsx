"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight, User, Calendar, Home, Phone } from "lucide-react";
import { subscribeClientAuth } from "@/src/services/firebase/creditCasesService";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const unsub = subscribeClientAuth((user) => {
      setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  const navItems: { label: string; href: string; sectionId?: string }[] = [
    { label: "Nosotros", href: "/#about", sectionId: "about" },
    { label: "Soluciones", href: "/#solutions", sectionId: "solutions" },
    { label: "Enfoque", href: "/#approach", sectionId: "approach" },
    { label: "Agenda", href: "/citas" },
    { label: "Contacto", href: "/contacto" },
  ];

  const handleNavClick = (
    e: React.MouseEvent,
    item: { href: string; sectionId?: string }
  ) => {
    if (mobileMenuOpen) setMobileMenuOpen(false);
    if (item.sectionId && pathname === "/") {
      e.preventDefault();
      const el = document.getElementById(item.sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <>
      {/* ============================================================== */}
      {/* SECTION 01 — FLOATING MINIMALIST NAVIGATION BAR                */}
      {/* ============================================================== */}
      <div className="sticky top-0 z-50 w-full px-3 sm:px-6 pt-3 sm:pt-4 pb-2 pointer-events-none">
        <header className="pointer-events-auto max-w-6xl mx-auto bg-white/92 backdrop-blur-xl border border-[#E5EAF0]/90 rounded-2xl shadow-[0_8px_30px_-10px_rgba(11,29,53,0.07)]">
          <div className="px-4 sm:px-6 h-14 sm:h-[62px] flex items-center justify-between gap-4">
            {/* Left: Brand Logo */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <Image
                src="/logo-transparent.png"
                alt="NEXT CONNECTION GROUP"
                width={92}
                height={26}
                className="h-6 sm:h-[26px] w-auto object-contain transition-opacity group-hover:opacity-80"
                priority
              />
            </Link>

            {/* Center: Minimalist Links */}
            <nav
              aria-label="Navegación principal"
              className="hidden md:flex items-center gap-1 lg:gap-1.5"
            >
              {navItems.map((item) => {
                const isActive = !item.sectionId && pathname === item.href;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item)}
                    className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                      isActive
                        ? "text-[#123B68] bg-[#EAF1F8] font-semibold"
                        : "text-[#475569] hover:text-[#0B1D35] hover:bg-[#F6F8FB]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Portal + Dark Navy CTA */}
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              {currentUser ? (
                <Link
                  href="/portal"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] font-semibold text-[#111827] hover:bg-[#F6F8FB] transition-colors"
                >
                  <span className="w-6 h-6 rounded-full bg-[#123B68] text-white flex items-center justify-center text-[11px] font-bold">
                    {currentUser.displayName
                      ? currentUser.displayName.charAt(0).toUpperCase()
                      : currentUser.email?.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[90px] truncate">
                    {currentUser.displayName?.split(" ")[0] || "Portal"}
                  </span>
                </Link>
              ) : (
                <Link
                  href="/portal/login"
                  className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#475569] hover:text-[#0B1D35] hover:bg-[#F6F8FB] transition-colors"
                >
                  Mi Portal
                </Link>
              )}

              <Link
                href="/contacto"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1D35] hover:bg-[#123B68] text-white text-[13px] font-semibold transition-all duration-200 hover:shadow-[0_6px_18px_-4px_rgba(18,59,104,0.38)]"
              >
                <span>Descubre Next Connection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <div className="flex sm:hidden items-center gap-2">
              <Link
                href="/contacto"
                className="px-3.5 py-1.5 rounded-xl bg-[#0B1D35] text-white text-xs font-semibold"
              >
                Contacto
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-[#111827] hover:bg-[#F6F8FB] transition-colors"
                aria-label="Abrir menú de navegación"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-[#E5EAF0] px-4 pt-3 pb-5 space-y-1 bg-white rounded-b-2xl">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-[#111827] hover:bg-[#F6F8FB]"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#64748B]" />
                </Link>
              ))}
              <div className="pt-3 mt-2 border-t border-[#E5EAF0] flex flex-col gap-2">
                <Link
                  href="/contacto"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-xl bg-[#0B1D35] text-white text-sm font-semibold"
                >
                  Contacto directo
                </Link>
                <Link
                  href={currentUser ? "/portal" : "/portal/login"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-xl bg-[#F6F8FB] border border-[#E5EAF0] text-[#111827] text-sm font-semibold"
                >
                  {currentUser ? "Ir a Mi Portal" : "Iniciar Sesión"}
                </Link>
              </div>
            </div>
          )}
        </header>
      </div>

      {/* Mobile Bottom Bar */}
      <nav
        aria-label="Navegación móvil"
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white/95 backdrop-blur-xl border-t border-[#E5EAF0] px-2 py-1.5 shadow-[0_-6px_20px_rgba(11,29,53,0.06)] safe-area-bottom"
      >
        <div className="grid grid-cols-4 max-w-md mx-auto">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              pathname === "/"
                ? "text-[#123B68] bg-[#EAF1F8]/70 font-bold"
                : "text-[#64748B] font-medium"
            }`}
          >
            <Home className="w-[18px] h-[18px]" />
            <span className="text-[10.5px] mt-1">Inicio</span>
          </Link>

          <Link
            href="/citas"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              pathname === "/citas"
                ? "text-[#123B68] bg-[#EAF1F8]/70 font-bold"
                : "text-[#64748B] font-medium"
            }`}
          >
            <Calendar className="w-[18px] h-[18px]" />
            <span className="text-[10.5px] mt-1">Agenda</span>
          </Link>

          <Link
            href="/contacto"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              pathname === "/contacto"
                ? "text-[#123B68] bg-[#EAF1F8]/70 font-bold"
                : "text-[#64748B] font-medium"
            }`}
          >
            <Phone className="w-[18px] h-[18px]" />
            <span className="text-[10.5px] mt-1">Contacto</span>
          </Link>

          <Link
            href={currentUser ? "/portal" : "/portal/login"}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              pathname.startsWith("/portal")
                ? "text-[#123B68] bg-[#EAF1F8]/70 font-bold"
                : "text-[#64748B] font-medium"
            }`}
          >
            <User className="w-[18px] h-[18px]" />
            <span className="text-[10.5px] mt-1 truncate max-w-[68px]">
              {currentUser ? currentUser.displayName?.split(" ")[0] || "Portal" : "Mi Portal"}
            </span>
          </Link>
        </div>
      </nav>
    </>
  );
}
