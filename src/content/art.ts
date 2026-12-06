import type { HeroArt } from "@/types/content";

/**
 * Commissioned artwork for the hero, one file per theme.
 *
 * Put the files in public/art/ and rebuild (pushing to GitHub does that).
 * Names are given without an extension: the build takes .avif, .webp, .png,
 * .jpg or .svg. Any slot without a file keeps the built-in vector layer, so
 * the page never shows a gap. Use transparent PNG or WebP for the statue and
 * the vortex.
 */
export const heroArt: HeroArt = {
  backdrop: {
    ousia: "backdrop-ousia",
    pneuma: "backdrop-pneuma",
    // Keep the bottom of the painting (river, bridge) and a little right of centre (the city) in view
    focus: "60% 100%",
  },
  statue: {
    ousia: "statue-ousia",
    pneuma: "statue-pneuma",
    height: 380,
    includesBeam: false,
    beamFrom: 0.04,
    cliff: true,
  },
  vortex: {
    ousia: "vortex-ousia",
    pneuma: "vortex-pneuma",
  },
};
