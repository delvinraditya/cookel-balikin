"use client";

import { useEffect } from "react";

// Satu pendengar untuk semua elemen .glow, supaya ratusan kartu tetap ringan.
export function PointerLight() {
  useEffect(() => {
    if (!matchMedia("(hover: hover)").matches) return;
    function move(event: PointerEvent) {
      const card = (event.target as Element).closest<HTMLElement>(".glow");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--x", `${event.clientX - box.left}px`);
      card.style.setProperty("--y", `${event.clientY - box.top}px`);
    }
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
  return null;
}
