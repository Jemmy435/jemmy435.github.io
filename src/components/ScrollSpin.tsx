"use client";

import { useEffect } from "react";

/** Turns page scroll into --spin (degrees) on <html>, so clockwork turns as you scroll. */
export function ScrollSpin({ degreesPerPixel = 0.16 }: { degreesPerPixel?: number }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    let frame = 0;
    const update = () => {
      frame = 0;
      root.style.setProperty("--spin", (scrollY * degreesPerPixel).toFixed(2));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [degreesPerPixel]);
  return null;
}
