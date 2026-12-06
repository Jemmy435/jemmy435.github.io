/**
 * Geometry for the foreground monument: a grassy cliff with rocks, and on it a
 * stone pedestal crowned with a gilded armillary sphere. The beam of light
 * rises from the sphere's core.
 *
 * Local coordinates in scene units: (0, 0) is where the pedestal meets the
 * rock, y grows downward, and the bottom of the hero is at y = BOTTOM.
 * The cliff runs far to the left so it always reaches the edge of the screen.
 */

/** From the foot of the pedestal down to the bottom edge of the hero. */
export const BOTTOM = 114;
/** The sphere's core, where the beam starts. */
export const CORE: [number, number] = [0, -276];
/** The vortex's centre, relative to the foot of the pedestal. */
export const VORTEX: [number, number] = [214, -150];

type XY = [number, number];
const n = (v: number) => Math.round(v * 10) / 10;
const poly = (...ps: XY[]) => `M${ps.map(([x, y]) => `${n(x)} ${n(y)}`).join(" L")} Z`;

/** Smooth a list of points into a dense polyline (Catmull-Rom). */
function smooth(pts: XY[], step = 8): XY[] {
  const out: XY[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)] as XY;
    const p1 = pts[i] as XY;
    const p2 = pts[i + 1] as XY;
    const p3 = pts[Math.min(pts.length - 1, i + 2)] as XY;
    const k = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1] as XY);
  return out;
}
const line = (pts: XY[]) => pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(" L");

/** The cliff's skyline: a rise on the left, the ledge under the pedestal, then a long slope down to the right. */
const EDGE = smooth([
  [-2400, -34], [-1700, -46], [-1150, -70], [-760, -64], [-520, -76], [-340, -100], [-230, -92],
  [-150, -60], [-96, -20], [-60, -11], [60, -10], [140, -2], [240, 22], [360, 52], [500, 86], [640, 122], [720, 150],
]);

/** A two-tone boulder: the whole stone, then its lit upper-left face. */
function boulder(cx: number, cy: number, w: number, h: number, tilt = 0): { rock: string; lit: string } {
  const p = (x: number, y: number): XY => [cx + x * w + y * tilt * w, cy + y * h];
  return {
    rock: poly(p(-0.5, 0.45), p(-0.44, -0.12), p(-0.18, -0.5), p(0.2, -0.46), p(0.47, -0.08), p(0.52, 0.45)),
    lit: poly(p(-0.44, -0.12), p(-0.18, -0.5), p(0.2, -0.46), p(0.02, -0.06), p(-0.26, 0.1)),
  };
}

/** Grass tufts along the edge: three blades each. */
function tufts(): string {
  let d = "";
  const at = [-1500, -1180, -900, -640, -450, -300, -190, -130, 110, 190, 300, 420, 560];
  for (const x of at) {
    const i = EDGE.findIndex((p) => p[0] >= x);
    const [px, py] = EDGE[Math.max(0, i)] as XY;
    const s = x < 0 ? 1 : 0.85;
    d += ` M${n(px - 7 * s)} ${n(py + 1)} L${n(px - 5 * s)} ${n(py - 9 * s)} L${n(px - 2 * s)} ${n(py + 1)} Z`;
    d += ` M${n(px - 2 * s)} ${n(py + 1)} L${n(px + 1 * s)} ${n(py - 13 * s)} L${n(px + 3 * s)} ${n(py + 1)} Z`;
    d += ` M${n(px + 3 * s)} ${n(py + 1)} L${n(px + 7 * s)} ${n(py - 8 * s)} L${n(px + 8 * s)} ${n(py + 1)} Z`;
  }
  return d.trim();
}

function cliff() {
  const top = line(EDGE);
  const rim = `M${top} L${line([...EDGE].reverse().map(([x, y]) => [x, y + 7] as XY))} Z`;
  // A darker lower band gives the hill some volume
  const low = smooth([[-2400, 40], [-1400, 30], [-700, 18], [-260, 40], [-120, 62], [60, 52], [260, 70], [460, 112], [640, 150], [720, 160]]);
  const rocks = [
    boulder(0, 14, 196, 52), // the plinth rock under the pedestal
    boulder(-300, -100, 64, 30, 0.1),
    boulder(196, 26, 86, 34, -0.1),
    boulder(-210, 82, 104, 44, 0.15),
    boulder(452, 108, 92, 34),
    boulder(-470, 128, 150, 70, 0.05),
    boulder(-760, -66, 50, 20),
  ];
  return {
    grass: `M-2400 160 L${top} L720 160 Z`,
    rim,
    shade: `M${line(low)} L720 170 L-2400 170 Z`,
    rocks: rocks.map((b) => b.rock).join(" "),
    rocksLit: rocks.map((b) => b.lit).join(" "),
    tufts: tufts(),
  };
}

/** A round slab seen from a little above: the side band, then the top face. */
function slab(cy: number, rx: number, ry: number, h: number) {
  return {
    side: `M${-rx} ${cy} V${cy + h} A${rx} ${ry} 0 0 0 ${rx} ${cy + h} V${cy} Z`,
    top: `M${-rx} ${cy} A${rx} ${ry} 0 1 0 ${rx} ${cy} A${rx} ${ry} 0 1 0 ${-rx} ${cy} Z`,
  };
}

/** A band around a round shaft at height y. */
function band(y: number, w: number, h: number, e: number) {
  return `M${-w} ${y} A${w} ${e} 0 0 0 ${w} ${y} V${y + h} A${w} ${e} 0 0 1 ${-w} ${y + h} Z`;
}

function pedestal() {
  const s1 = slab(-10, 66, 10, 10);
  const s2 = slab(-24, 52, 8, 12);
  const plate = slab(-222, 38, 6, 6);
  const cap = slab(-238, 12, 3, 3);
  return {
    sides: [s1.side, s2.side, plate.side, cap.side].join(" "),
    tops: [s1.top, s2.top, plate.top, cap.top].join(" "),
    // Order matters for overlap: the bottom slab first, the cap last
    stack: [s1, s2],
    column: "M-32 -26 C-30 -92 -22 -152 -19 -200 L19 -200 C22 -152 30 -92 32 -26 Z",
    capital: "M-19 -200 C-23 -206 -31 -207 -36 -214 L36 -214 C31 -207 23 -206 19 -200 Z",
    stem: "M-7 -238 V-222 H7 V-238 Z",
    plate,
    cap,
    /** Recessed panel on the lower shaft, with the emblem in it */
    panel: "M-16 -44 V-92 Q-16 -104 0 -108 Q16 -104 16 -92 V-44 Z",
    emblem: "M0 -92 L8 -74 L0 -56 L-8 -74 Z",
    emblemCore: "M0 -84 L3.6 -74 L0 -64 L-3.6 -74 Z",
    glowBand: band(-128, 24.6, 9, 5),
    collar: `${band(-44, 30.6, 4, 7)} ${band(-190, 19.8, 4, 4)}`,
    /** The gilded armillary sphere: centre, radius, and its rings */
    sphere: { cx: CORE[0], cy: CORE[1], r: 38 },
    star: (() => {
      const [x, y, r, k] = [0, -324, 10, 2];
      return `M${x} ${y - r} L${x + k} ${y - k} L${x + r} ${y} L${x + k} ${y + k} L${x} ${y + r} L${x - k} ${y + k} L${x - r} ${y} L${x - k} ${y - k} Z`;
    })(),
  };
}

export const monument = { cliff: cliff(), pedestal: pedestal() };
