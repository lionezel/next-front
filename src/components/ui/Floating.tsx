"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { ECOSYSTEM_INFO } from "@/src/config/verticals";

export function Floating() {
  return (
    <div className="hidden md:flex fixed bottom-5 right-5 z-40">
      <a
        href={`https://wa.me/${ECOSYSTEM_INFO.contact.whatsapp.replace(/[^0-9]/g, "")}?text=Hola,%20quisiera%20solicitar%20asesor%C3%ADa%20personalizada%20con%20un%20especialista`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-12 h-12 rounded-full bg-[#0B1D35] hover:bg-[#123B68] text-white border border-white/15 shadow-[0_12px_28px_-6px_rgba(11,29,53,0.45)] flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
        aria-label="Hablar por WhatsApp con un asesor"
        title="Hablar por WhatsApp"
      >
        <MessageCircle className="w-5 h-5" />
      </a>
    </div>
  );
}

export default Floating;
