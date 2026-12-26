import type { HeroArt } from "@/types/content";

/**
 * Optional artwork for the hero, one file per theme, in public/art/.
 *
 * Names are given without an extension: the build takes .avif, .webp, .png,
 * .jpg or .svg. Put a file there and push to use it; a slot without a file
 * keeps the drawn version.
 */
export const heroArt: HeroArt = {
  backdrop: {
    ousia: "backdrop-ousia",
    pneuma: "backdrop-pneuma",
    focus: "50% 50%",
  },
  vortex: {
    ousia: "vortex-ousia",
    pneuma: "vortex-pneuma",
  },
};
