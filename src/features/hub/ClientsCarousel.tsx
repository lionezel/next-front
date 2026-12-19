"use client";

import React, { useEffect, useState } from "react";
import { Partner } from "@/src/types/firebase";
import { subscribePartners, fallbackPartners } from "@/src/services/firebase/partners.service";

function PartnerWordmark({ name }: { name: string }) {
  return (
    <span className="font-display text-sm sm:text-base font-bold tracking-[-0.02em] text-[#191C1F] whitespace-nowrap">
      {name}
    </span>
  );
}

interface ClientsCarouselProps {
  category?: string;
  title?: string;
  subtitle?: string;
}

export default function ClientsCarousel({}: ClientsCarouselProps = {}) {
  const [partners, setPartners] = useState<Partner[]>(fallbackPartners);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const unsub = subscribePartners((data) => {
      if (data && data.length > 0) {
        setPartners(data);
      }
    });

    return () => unsub();
  }, []);

  const displayItems =
    partners.length === 0 ? [] : [...partners, ...partners, ...partners];

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-black/[0.06] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.08em] text-[#75808A] mb-7 sm:mb-9">
          Respaldado por más de 35 aseguradoras y entidades financieras líderes
        </p>

        <div
          className="relative w-full overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="absolute left-0 top-0 bottom-0 w-14 sm:w-28 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-14 sm:w-28 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

          <div
            className={`flex items-center gap-10 sm:gap-16 w-max ${
              isPaused ? "" : "animate-marquee"
            }`}
          >
            {displayItems.map((partner, index) => (
              <div
                key={`${partner.id}-${index}`}
                className="flex items-center justify-center px-3 py-2 opacity-45 hover:opacity-100 grayscale hover:grayscale-0 transition-all duration-300 cursor-default select-none shrink-0"
                title={partner.name}
              >
                {partner.logoUrl ? (
                  <img
                    src={partner.logoUrl}
                    alt={partner.name}
                    className="h-7 sm:h-8 max-w-[130px] object-contain"
                  />
                ) : (
                  <PartnerWordmark name={partner.name} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
