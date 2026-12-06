"use client";

import { setTheme, useTheme } from "@/lib/theme";
import { site } from "@/content/site";
import type { ResolvedPair } from "@/types/content";
import { Cradle } from "./Cradle";
import { OrbLayers } from "./Vortex";
import s from "./Amplifier.module.css";

/*
 * The theme switch in the hero: one energy orb held in a cradle (a pearl spire,
 * two gold arms and a round pedestal), drifting as if suspended in calm water
 * over its own soft shadow. Clicking it, like the pill in the nav, switches
 * Pneuma and Ousia; the orb morphs between gold and violet over 750ms.
 * Visual state comes from html[data-theme], so it is right before hydration.
 */
export function Amplifier({ art, className = "" }: { art: ResolvedPair; className?: string }) {
  const ousia = useTheme() !== "light";
  const next = ousia ? site.themes.light : site.themes.dark;
  const drawn = !art.ousia && !art.pneuma;
  return (
    <div className={`${s.stage} ${className}`}>
      <span className={s.ground} aria-hidden="true">
        <i className={s.shadow} />
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={ousia}
        aria-label={`${site.themes.dark.name} mode`}
        title={`Switch to ${next.name}`}
        className={s.amp}
        onClick={() => setTheme(ousia ? "light" : "dark")}
      >
        <span className={s.bob}>
          <span className={s.sway}>
            <span className={s.tilt}>
          <span className={s.flare} aria-hidden="true">
            <i className={`${s.halo} ${s.ou}`} />
            <i className={`${s.halo} ${s.pn}`} />
          </span>
          <span className={`${s.cradle} ${s.ou} ${s.base}`}>
            <Cradle tone="ou" />
          </span>
          <span className={`${s.cradle} ${s.pn}`}>
            <Cradle tone="pn" />
          </span>
          <span className={drawn ? `${s.orb} ${s.drawn}` : s.orb}>
            <span className={s.breath}>
              <OrbLayers art={art} />
            </span>
          </span>
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}
