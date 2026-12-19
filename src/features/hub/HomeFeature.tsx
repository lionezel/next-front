"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ModernAppHome from "./ModernAppHome";
import VerticalInfoModal from "@/src/components/common/VerticalInfoModal";
import { VerticalKey } from "@/src/types/common";

export default function HomeFeature() {
  const router = useRouter();
  const [selectedVertical, setSelectedVertical] = useState<any | null>(null);

  useEffect(() => {
    const handleOpenModal = (e: any) => {
      if (e.detail?.vertical) {
        setSelectedVertical(e.detail.vertical);
      }
    };

    window.addEventListener("open-vertical-modal", handleOpenModal);

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const v = params.get("vertical") as VerticalKey;
      if (v) setSelectedVertical(v);
    }

    return () => {
      window.removeEventListener("open-vertical-modal", handleOpenModal);
    };
  }, []);

  const handleCloseModal = () => {
    setSelectedVertical(null);
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  };

  const handleBookFromModal = (verticalKey: VerticalKey) => {
    handleCloseModal();
    router.push(`/citas?servicio=${verticalKey}`);
  };

  return (
    <main className="min-h-screen pb-16 md:pb-0 bg-white">
      <ModernAppHome
        onSelectVertical={(v) => setSelectedVertical(v)}
        onBookAppointment={() => router.push("/contacto")}
      />

      <VerticalInfoModal
        verticalKey={selectedVertical}
        onClose={handleCloseModal}
        onBookAppointment={handleBookFromModal}
      />
    </main>
  );
}
