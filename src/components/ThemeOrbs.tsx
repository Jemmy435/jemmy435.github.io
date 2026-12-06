"use client";

import { setTheme, useTheme } from "@/lib/theme";
import { site } from "@/content/site";
import type { ResolvedPair } from "@/types/content";
import { VortexOrb } from "./Vortex";
import s from "./ThemeOrbs.module.css";

/*
 * The theme switch in the hero: the Pneuma and Ousia vortices, nothing else.
 * The one for the theme that is on stands large in front; the other recedes,
 * small, faint and blurred, like an echo behind it. Switching brings the echo
 * forward and sends the other back (800ms), and both keep turning throughout.
 * Visual state comes from html[data-theme], so it is right before hydration.
 */
export function ThemeOrbs({ art, className = "" }: { art: ResolvedPair; className?: string }) {
  const ousia = useTheme() !== "light";
  const next = ousia ? site.themes.light : site.themes.dark;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ousia}
      aria-label={`${site.themes.dark.name} mode`}
      title={`Switch to ${next.name}`}
      className={`${s.pair} ${className}`}
      onClick={() => setTheme(ousia ? "light" : "dark")}
    >
      <span className={`${s.orb} ${s.ousia}`}>
        <i className={s.halo} />
        <VortexOrb tone="ousia" src={art.ousia} />
      </span>
      <span className={`${s.orb} ${s.pneuma}`}>
        <i className={s.halo} />
        <VortexOrb tone="pneuma" src={art.pneuma} />
      </span>
    </button>
  );
}
