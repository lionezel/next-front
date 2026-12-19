"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin, ExternalLink } from "lucide-react";
import { ECOSYSTEM_INFO } from "@/src/config/verticals";

export default function Footer() {
  const navLinks = [
    { label: "Nosotros", href: "/#about" },
    { label: "Soluciones", href: "/#solutions" },
    { label: "Enfoque", href: "/#approach" },
    { label: "Agenda", href: "/citas" },
    { label: "Contacto", href: "/contacto" },
  ];

  return (
    <footer className="w-full bg-white border-t border-[#E5EAF0] text-[#64748B] text-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-16 pb-24 md:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo-transparent.png"
                alt="NEXT CONNECTION GROUP"
                width={96}
                height={28}
                className="h-7 w-auto object-contain"
              />
              <span className="font-display text-xs font-bold tracking-[0.12em] uppercase text-[#0B1D35]">
                Connection Group
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#64748B] max-w-xs">
              Planificación financiera y patrimonial con visión estratégica,
              claridad y acompañamiento a largo plazo.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#111827] mb-4">
              Navegación
            </h4>
            <ul className="space-y-2.5 text-xs">
              {navLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-[#64748B] hover:text-[#123B68] transition-colors font-medium"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Portal Column */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#111827] mb-4">
              Legal &amp; Acceso
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <span className="text-[#64748B] hover:text-[#123B68] transition-colors cursor-pointer font-medium">
                  Política de privacidad
                </span>
              </li>
              <li>
                <span className="text-[#64748B] hover:text-[#123B68] transition-colors cursor-pointer font-medium">
                  Términos y condiciones
                </span>
              </li>
              <li>
                <Link
                  href="/portal"
                  className="text-[#64748B] hover:text-[#123B68] transition-colors font-medium"
                >
                  Portal de clientes
                </Link>
              </li>
              <li>
                <a
                  href={ECOSYSTEM_INFO.adminPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#123B68] hover:text-[#0B1D35] transition-colors font-semibold"
                >
                  <span>Acceso administrador</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Verified Contact Column */}
          <div className="lg:col-span-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#111827] mb-4">
              Contacto
            </h4>
            <ul className="space-y-2.5 text-xs text-[#64748B]">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#285B8E] shrink-0" />
                <span>{ECOSYSTEM_INFO.contact.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#285B8E] shrink-0" />
                <span className="break-all">{ECOSYSTEM_INFO.contact.email}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#285B8E] shrink-0 mt-0.5" />
                <span>{ECOSYSTEM_INFO.contact.address}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 pt-6 border-t border-[#E5EAF0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <p>© 2026 NEXT CONNECTION GROUP. Todos los derechos reservados.</p>
          <span className="text-[11px] text-[#94A3B8]">
            Planificación Financiera y Patrimonial
          </span>
        </div>
      </div>
    </footer>
  );
}
