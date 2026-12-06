/**
 * Geometry for the hero's sky: a star field, soft wisps of cloud or nebula, and a sea
 * of cloud along the bottom that the page rises out of. No land: the Ousia and
 * Pneuma orbs are the subject.
 *
 * The stars live in a 1600 × 1000 box that covers the hero. Wisps and the cloud
 * sea are placed in percent of the hero and sized in scene units.
 * Built once from a fixed seed so the server and the browser agree.
 */

export const W = 1600;
export const H = 1000;
const X0 = -600;
const X1 = 2200;

type Rand = () => number;

function seeded(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const n = (v: number) => Math.round(v * 10) / 10;

export interface Spark { x: number; y: number; r: number }

/**
 * A soft shape of cloud or nebula, drawn as an ellipse with a blurred edge:
 * centre in percent of the hero, size in scene units, a tilt in degrees,
 * strength, and a slow drift.
 */
export interface Wisp { left: number; top: number; w: number; h: number; rot: number; o: number; drift: number; dur: number }

/** One puff of the cloud sea: centre in percent of the hero's width, size in scene units. */
export interface Puff { left: number; w: number; h: number }

function buildSky() {
  const r = seeded(2718);
  const stars: Spark[] = Array.from({ length: 130 }, () => ({ x: n(X0 + r() * (X1 - X0)), y: n(r() * 900), r: n(0.6 + r() * 1.2) }));
  // Wisps: long and thin, mostly high up and to the right, away from the text
  const wisps: Wisp[] = ([
    [10, 14, 620, 110, -6, 0.8, 30, 60],
    [44, 7, 520, 84, 4, 0.6, -24, 70],
    [80, 13, 720, 150, -8, 1, 26, 76],
    [97, 50, 560, 120, 10, 0.75, -20, 64],
    [64, 72, 760, 130, -4, 0.7, 22, 72],
  ] as const).map(([left, top, w, h, rot, o, drift, dur]) => ({ left, top, w, h, rot, o, drift, dur }));
  // The cloud sea: overlapping soft ellipses along the bottom, a paler row behind a fuller one
  const sea = {
    back: Array.from({ length: 9 }, (_, i): Puff => ({ left: n(-6 + i * 14 + r() * 6), w: n(420 + r() * 240), h: n(170 + r() * 80) })),
    front: Array.from({ length: 8 }, (_, i): Puff => ({ left: n(-2 + i * 15 + r() * 6), w: n(480 + r() * 260), h: n(150 + r() * 70) })),
  };
  return { stars, wisps, sea };
}

export const sky = buildSky();
