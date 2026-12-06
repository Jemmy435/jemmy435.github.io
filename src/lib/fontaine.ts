/**
 * Geometry for the hero backdrop: an original Belle Époque river city at the
 * foot of snow-capped mountains, in flat painted layers.
 *
 * Back to front: angular clouds and stars, a hazy far range, teal mountains
 * with snow caps, forested hills, the city on its quay (a round tower, a clock
 * tower, a domed pavilion with a fan window, a glass-vaulted hall, a domed
 * gallery with a fountain, slender towers, a village with a chapel and a
 * shopfront), the stone embankment, a stone arch bridge with lamps, the river.
 *
 * The statue, its cliff, the beam and the vortex are drawn separately (see
 * monument.ts) because they follow the text column, not the landscape.
 *
 * Coordinates live in a 1600 × 1000 box pinned to the bottom of the hero.
 * Land and water run on from x -600 to 2200 so very wide screens stay filled.
 * Built once from a fixed seed so the server and the browser agree.
 */

export const W = 1600;
export const H = 1000;
/** The city stands on the quay. */
export const QUAY = 700;
/** The river's far edge, at the foot of the embankment. */
export const WATER = 772;
export const X0 = -600;
export const X1 = 2200;

type XY = [number, number];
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
const mix = (p: XY, q: XY, t: number): XY => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const poly = (...ps: XY[]) => `M${ps.map(([x, y]) => `${n(x)} ${n(y)}`).join(" L")} Z`;
const rect = (x0: number, y0: number, x1: number, y1: number) => `M${n(x0)} ${n(y1)} V${n(y0)} H${n(x1)} V${n(y1)} Z`;
/** Window with a round head: left x, top y, width, bottom y. */
const arch = (x: number, top: number, w: number, bottom: number) =>
  `M${n(x)} ${n(bottom)} V${n(top + w / 2)} A${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(x + w)} ${n(top + w / 2)} V${n(bottom)} Z`;
/** Pointed (lancet) window. */
const lancet = (x: number, top: number, w: number, bottom: number) =>
  `M${n(x)} ${n(bottom)} V${n(top + w * 0.9)} Q${n(x)} ${n(top + w * 0.2)} ${n(x + w / 2)} ${n(top)} Q${n(x + w)} ${n(top + w * 0.2)} ${n(x + w)} ${n(top + w * 0.9)} V${n(bottom)} Z`;
/** A dome on a base line: centre x, base y, radius, height. */
const domeShape = (cx: number, base: number, r: number, h: number) =>
  `M${n(cx - r)} ${n(base)} C${n(cx - r)} ${n(base - h * 0.78)} ${n(cx - r * 0.55)} ${n(base - h)} ${n(cx)} ${n(base - h)} C${n(cx + r * 0.55)} ${n(base - h)} ${n(cx + r)} ${n(base - h * 0.78)} ${n(cx + r)} ${n(base)} Z`;
/** The lit crescent on the left of a dome. */
const domeShine = (cx: number, base: number, r: number, h: number) =>
  `M${n(cx - r * 0.9)} ${n(base)} C${n(cx - r * 0.9)} ${n(base - h * 0.72)} ${n(cx - r * 0.5)} ${n(base - h * 0.96)} ${n(cx - r * 0.06)} ${n(base - h)} C${n(cx - r * 0.34)} ${n(base - h * 0.82)} ${n(cx - r * 0.52)} ${n(base - h * 0.42)} ${n(cx - r * 0.46)} ${n(base)} Z`;
/** Ribs running from a dome's crown to its base. */
const domeRibs = (cx: number, base: number, r: number, h: number, ks: number[]) =>
  ks.map((k) => `M${n(cx)} ${n(base - h)} Q${n(cx + k * r * 1.08)} ${n(base - h * 0.86)} ${n(cx + k * r)} ${n(base)}`).join(" ");

/* ---------------- Mountains ---------------- */

/** One mountain in flat planes: a sunlit left face, a shaded right face, a deeper hollow and a two-tone snow cap. */
export interface Mountain { lit: string; shade: string; deep: string; snowLit: string; snowShade: string }

function mountain(rand: Rand, x: number, top: number, hl: number, hr: number, base: number, snowLine: number): Mountain {
  const h = base - top;
  const A: XY = [x, top];
  const L: XY = [x - hl, base];
  const R: XY = [x + hr, base];
  const j = () => (rand() - 0.5) * h * 0.06;
  // Left and right edges, a little uneven, with a shoulder on each side
  const P1: XY = [A[0] - hl * 0.32 + j(), A[1] + h * 0.3 + j()];
  const P2: XY = [A[0] - hl * 0.6 - h * 0.03, A[1] + h * 0.58 + j()];
  const P3: XY = [A[0] - hl * 0.84 + j(), A[1] + h * 0.84];
  const Q1: XY = [A[0] + hr * 0.3 + j(), A[1] + h * 0.27 + j()];
  const Q2: XY = [A[0] + hr * 0.58 + h * 0.03, A[1] + h * 0.55 + j()];
  const Q3: XY = [A[0] + hr * 0.82 + j(), A[1] + h * 0.82];
  // The ridge dividing light from shade, kinking on its way down
  const M: XY = [x + hr * (0.12 + rand() * 0.16), base];
  const K1: XY = [mix(A, M, 0.3)[0] - hl * 0.05 + j(), mix(A, M, 0.3)[1]];
  const K2: XY = [mix(A, M, 0.62)[0] + hr * 0.06 + j(), mix(A, M, 0.62)[1]];
  const lit = poly(L, P3, P2, P1, A, K1, K2, M);
  const shade = poly(A, Q1, Q2, Q3, R, M, K2, K1);
  // A hollow on the shaded face, and a gully down the lit face
  const deep = `${poly(K2, mix(Q2, Q3, 0.4), mix(M, R, 0.55), M)} ${poly(mix(A, P1, 0.7), mix(P1, P2, 0.5), mix(L, M, 0.55), mix(K1, K2, 0.5))}`;
  let snowLit = "";
  let snowShade = "";
  if (top < snowLine) {
    // How far down the cap reaches, as a fraction of the first edge segments
    const s = Math.min(0.95, (snowLine - top) / (h * 0.3)) * (0.75 + rand() * 0.2);
    const SL = mix(A, P1, s);
    const SK = mix(A, K1, Math.min(1, s * 1.05));
    const SR = mix(A, Q1, s * 0.85);
    const tooth = (p: XY, q: XY, t: number, d: number): XY => { const m = mix(p, q, t); return [m[0], m[1] + d]; };
    const drop = h * 0.07;
    snowLit = poly(A, SL, tooth(SL, SK, 0.3, drop), tooth(SL, SK, 0.55, -drop * 0.2), tooth(SL, SK, 0.78, drop * 0.8), SK);
    snowShade = poly(A, SK, tooth(SK, SR, 0.35, drop * 0.9), tooth(SK, SR, 0.6, drop * 0.1), tooth(SK, SR, 0.8, drop * 0.7), SR);
  }
  return { lit, shade, deep, snowLit, snowShade };
}

/** A row of mountains, drawn from the lowest summit to the highest so the tall ones stand in front. */
function range(rand: Rand, list: Array<[number, number, number, number]>, base: number, snowLine: number): Mountain[] {
  return [...list].sort((a, b) => b[1] - a[1]).map(([x, top, hl, hr]) => mountain(rand, x, top, hl, hr, base, snowLine));
}

/** Pines: two-tier cones with a lit left half. */
function pines(rand: Rand, count: number, xs: [number, number], ground: (x: number) => number, depth: [number, number], size: [number, number]) {
  let dark = "";
  let lit = "";
  const trees: XY[] = [];
  const sizes: number[] = [];
  for (let i = 0; i < count; i++) {
    const x = xs[0] + rand() * (xs[1] - xs[0]);
    trees.push([n(x), n(ground(x) + depth[0] + rand() * (depth[1] - depth[0]))]);
    sizes.push(n(size[0] + rand() * (size[1] - size[0])));
  }
  trees
    .map((t, i) => [t, sizes[i] ?? size[0]] as const)
    .sort((a, b) => a[0][1] - b[0][1])
    .forEach(([[x, y], hgt]) => {
      dark += ` M${x} ${n(y - hgt)} L${n(x + hgt * 0.3)} ${n(y - hgt * 0.48)} L${n(x + hgt * 0.17)} ${n(y - hgt * 0.48)} L${n(x + hgt * 0.38)} ${y} L${n(x - hgt * 0.38)} ${y} L${n(x - hgt * 0.17)} ${n(y - hgt * 0.48)} L${n(x - hgt * 0.3)} ${n(y - hgt * 0.48)} Z`;
      lit += ` M${x} ${n(y - hgt)} L${n(x - hgt * 0.3)} ${n(y - hgt * 0.48)} L${n(x - hgt * 0.17)} ${n(y - hgt * 0.48)} L${n(x - hgt * 0.38)} ${y} L${x} ${y} Z`;
    });
  return { dark: dark.trim(), lit: lit.trim() };
}

/** Rolling forested hills: the top edge of the band at x. */
function hillTop(x: number): number {
  return 668 + 14 * Math.sin(x * 0.011 + 0.6) + 9 * Math.sin(x * 0.031 + 2.1) + 5 * Math.sin(x * 0.067);
}
function hills(): string {
  let d = `M${X0} 740 L${X0} ${n(hillTop(X0))}`;
  for (let x = X0 + 12; x <= X1; x += 12) d += ` L${x} ${n(hillTop(x))}`;
  return `${d} L${X1} 740 Z`;
}

/* ---------------- Clouds ---------------- */

/** An angular, two-tone cloud with a flat base at y = 0. */
export interface Cloud { x: number; y: number; light: string; shade: string; drift: number; dur: number }
function cloud(rand: Rand, w: number, h: number): { light: string; shade: string } {
  const k = 6 + Math.floor(rand() * 3);
  const top: XY[] = [[-w / 2, 0]];
  for (let i = 1; i < k; i++) {
    const t = i / k;
    top.push([-w / 2 + w * t + (rand() - 0.5) * (w / k) * 0.5, -h * (0.3 + 0.7 * Math.sin(Math.PI * t)) * (0.7 + rand() * 0.4)]);
  }
  top.push([w / 2, 0]);
  const light = poly(...top);
  const shade = poly([-w * 0.48, 0], [-w * 0.3, -h * 0.22], [-w * 0.04, -h * 0.15], [w * 0.2, -h * 0.28], [w * 0.42, -h * 0.12], [w * 0.49, 0]);
  return { light, shade };
}

/* ---------------- Buildings ---------------- */

/**
 * A building as layers of paint, back to front:
 * stone, its highlight and shadow, slate roofs, verdigris domes and their shine,
 * glass (turquoise by day, amber at night), glow for the big glazed halls,
 * and stroked lines: gilded trim and the frames over the glass.
 */
export interface Bldg { walls: string; hi: string; shade: string; roof: string; dome: string; domeLit: string; glass: string; glow: string; frame: string; trim: string }
type Key = keyof Bldg;

class Paint {
  private parts: Record<Key, string[]> = { walls: [], hi: [], shade: [], roof: [], dome: [], domeLit: [], glass: [], glow: [], frame: [], trim: [] };
  add(k: Key, ...d: string[]) { this.parts[k].push(...d); return this; }
  dome(cx: number, base: number, r: number, h: number, ribs: number[] = [-0.5, 0, 0.5]) {
    return this.add("dome", domeShape(cx, base, r, h)).add("domeLit", domeShine(cx, base, r, h)).add("trim", domeRibs(cx, base, r, h, ribs));
  }
  /** A small lantern on a crown, with a cap and a finial. */
  lantern(cx: number, y: number, w: number, h: number, spire: number) {
    return this.add("walls", rect(cx - w / 2, y - h, cx + w / 2, y))
      .add("glass", rect(cx - w * 0.22, y - h * 0.78, cx + w * 0.22, y - h * 0.18))
      .dome(cx, y - h, w * 0.62, w * 0.7, [0])
      .add("trim", `M${n(cx)} ${n(y - h - w * 0.7)} V${n(y - h - w * 0.7 - spire)}`);
  }
  done(): Bldg {
    const out = {} as Bldg;
    for (const k of Object.keys(this.parts) as Key[]) out[k] = this.parts[k].join(" ");
    return out;
  }
}

/** Mansard blocks: stone walls, a slate roof with dormers, a cornice, rows of windows; some with a dome. */
function blocks(rand: Rand, specs: Array<[number, number, number, number, ("corner" | "centre")?]>, lit = 0.6): Bldg {
  const p = new Paint();
  for (const [x, base, w, h, dome] of specs) {
    const top = base - h;
    const rh = Math.min(14, Math.max(7, w * 0.24));
    p.add("walls", rect(x, top, x + w, base));
    p.add("shade", rect(x + w - Math.max(3, w * 0.12), top, x + w, base));
    p.add("roof", `M${n(x - 1)} ${n(top)} L${n(x + 3)} ${n(top - rh)} H${n(x + w - 3)} L${n(x + w + 1)} ${n(top)} Z`);
    for (let dx = x + 6; dx <= x + w - 10; dx += 10) p.add("walls", arch(dx, top - rh * 0.7, 4, top - 1));
    p.add("trim", `M${n(x - 1.5)} ${n(top)} H${n(x + w + 1.5)} M${n(x)} ${n(top + 11)} H${n(x + w)}`);
    if (dome === "corner") p.dome(x + w - 8, top - rh + 1, 7, 13, [0]).add("trim", `M${n(x + w - 8)} ${n(top - rh - 12)} V${n(top - rh - 19)}`);
    if (dome === "centre") p.dome(x + w / 2, top - rh + 1, 12, 20).add("trim", `M${n(x + w / 2)} ${n(top - rh - 19)} V${n(top - rh - 27)}`);
    for (let wy = top + 15; wy < base - 9; wy += 11) {
      for (let wx = x + 4; wx < x + w - 6; wx += 7) {
        const win = rect(wx, wy, wx + 3.4, wy + 6);
        p.add(rand() < lit ? "glass" : "shade", win);
      }
    }
  }
  return p.done();
}

/** The round tower: a stone drum with two tiers of arched windows, a balcony, an upper drum and a verdigris dome. */
function roundTower(): Bldg {
  const cx = 1064;
  const p = new Paint();
  p.add("walls", rect(1032, 476, 1096, QUAY)).add("hi", rect(1038, 476, 1050, QUAY)).add("shade", rect(1080, 476, 1096, QUAY));
  p.add("trim", "M1032 612 H1096 M1032 548 H1096 M1032 488 H1096");
  // Two tiers of windows, narrowing toward the edges of the drum
  p.add("glass", arch(1057, 562, 14, 604), arch(1039, 568, 8, 602), arch(1081, 568, 8, 602));
  p.add("glass", arch(1058, 502, 12, 540), arch(1040, 508, 7, 538), arch(1082, 508, 7, 538));
  p.add("glow", arch(1055, 664, 18, QUAY));
  // Balcony, upper drum, cornice, dome and lantern
  p.add("walls", rect(1025, 470, 1103, 477)).add("trim", "M1027 461 H1101");
  for (let x = 1029; x <= 1099; x += 5) p.add("trim", `M${x} 461 V470`);
  p.add("walls", rect(1042, 438, 1086, 470)).add("shade", rect(1077, 438, 1086, 470));
  p.add("glass", arch(1049, 445, 6, 464), arch(1061, 445, 6, 464), arch(1073, 445, 6, 464));
  p.add("walls", rect(1038, 433, 1090, 438));
  p.dome(cx, 433, 25, 31).lantern(cx, 402, 10, 11, 14);
  return p.done();
}

/** The clock tower: a tall shaft with a lancet window, a clock, a balcony, a belfry and a cupola. */
function clockTower(): Bldg {
  const cx = 1213;
  const p = new Paint();
  p.add("walls", rect(1186, 366, 1240, QUAY)).add("hi", rect(1190, 366, 1197, QUAY)).add("shade", rect(1228, 366, 1240, QUAY));
  p.add("trim", "M1186 600 H1240 M1186 410 H1240 M1186 372 H1240");
  p.add("glass", lancet(1205, 424, 16, 566)).add("glow", lancet(1205, 424, 16, 566));
  p.add("frame", "M1213 432 V566 M1205 470 H1221 M1205 518 H1221");
  // Balcony with a balustrade
  p.add("walls", rect(1180, 359, 1246, 366)).add("trim", "M1182 350 H1244");
  for (let x = 1184; x <= 1242; x += 5) p.add("trim", `M${x} 350 V359`);
  // Belfry
  p.add("walls", rect(1190, 306, 1236, 359)).add("shade", rect(1227, 306, 1236, 359));
  p.add("glass", arch(1196, 314, 12, 352), arch(1216, 314, 12, 352));
  p.add("walls", rect(1185, 300, 1241, 306)).add("trim", "M1185 306 H1241");
  p.dome(cx, 300, 25, 34).lantern(cx, 266, 12, 12, 18);
  return p.done();
}

/** The domed pavilion: columns, a great fan window over the entrance, an attic and a wide dome. */
function pavilion(): Bldg {
  const cx = 1255;
  const p = new Paint();
  p.add("walls", rect(1180, 596, 1330, QUAY)).add("shade", rect(1318, 596, 1330, QUAY));
  p.add("hi", rect(1188, 604, 1196, QUAY), rect(1314, 604, 1322, QUAY));
  p.add("trim", "M1188 604 V700 M1196 604 V700 M1314 604 V700 M1322 604 V700");
  // The fan window: a half-round of glass with radiating bars, a transom under it
  const r = 42;
  const cy = 646;
  const fan = `M${cx - r} ${cy + 8} V${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} V${cy + 8} Z`;
  p.add("glass", fan).add("glow", fan);
  let bars = `M${cx - r} ${cy} H${cx + r} M${cx - 14} ${cy} A14 14 0 0 1 ${cx + 14} ${cy}`;
  for (let k = 1; k < 8; k++) {
    const a = Math.PI - (k * Math.PI) / 8;
    bars += ` M${n(cx + 14 * Math.cos(a))} ${n(cy - 14 * Math.sin(a))} L${n(cx + r * Math.cos(a))} ${n(cy - r * Math.sin(a))}`;
  }
  p.add("frame", bars);
  p.add("trim", `M${cx - r - 4} ${cy} A${r + 4} ${r + 4} 0 0 1 ${cx + r + 4} ${cy}`);
  p.add("glass", arch(1241, 664, 28, QUAY)).add("glow", arch(1241, 664, 28, QUAY));
  p.add("frame", "M1255 672 V700");
  // Cornice, attic, dome and lantern
  p.add("walls", rect(1174, 588, 1336, 596)).add("trim", "M1174 596 H1336");
  p.add("walls", rect(1194, 574, 1316, 588)).add("trim", "M1194 581 H1316");
  p.dome(cx, 574, 56, 40, [-0.7, -0.35, 0, 0.35, 0.7]).lantern(cx, 534, 12, 12, 16);
  return p.done();
}

/** The glass-vaulted hall: an arcade of windows under a long glazed vault with gilded ribs and dormers. */
function vaultHall(): Bldg {
  const p = new Paint();
  p.add("walls", rect(1300, 612, 1500, QUAY)).add("shade", rect(1488, 612, 1500, QUAY));
  for (let k = 0; k < 11; k++) p.add("glass", arch(1308 + k * 17.6, 638, 9, 690));
  p.add("walls", rect(1296, 606, 1504, 612)).add("trim", "M1296 612 H1504");
  // The vault, seen side-on: a squat half-ellipse with meridian ribs and two rings
  const [cx, base, rx, ry] = [1400, 606, 98, 92];
  const vault = `M${cx - rx} ${base} C${cx - rx} ${base - ry * 0.62} ${cx - rx * 0.56} ${base - ry} ${cx} ${base - ry} C${cx + rx * 0.56} ${base - ry} ${cx + rx} ${base - ry * 0.62} ${cx + rx} ${base} Z`;
  p.add("dome", vault).add("domeLit", domeShine(cx, base, rx, ry));
  const pt = (lon: number, lat: number): XY => [cx + rx * Math.sin(lon) * Math.cos(lat), base - ry * Math.sin(lat)];
  let ribs = "";
  for (const deg of [-62, -38, -13, 13, 38, 62]) {
    const lon = (deg * Math.PI) / 180;
    const pts = Array.from({ length: 9 }, (_, i) => pt(lon, (i / 8) * (Math.PI / 2)));
    ribs += ` M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(" L")}`;
  }
  for (const lat of [0.42, 0.85]) {
    const pts = Array.from({ length: 13 }, (_, i) => {
      const lon = -Math.PI / 2 + (i / 12) * Math.PI;
      const [x, y] = pt(lon, lat);
      return [x, y + 5 * Math.cos(lon) * Math.cos(lat)] as XY;
    });
    ribs += ` M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(" L")}`;
  }
  p.add("trim", ribs.trim());
  // Dormers low on the vault
  for (const deg of [-44, 0, 44]) {
    const [x, y] = pt((deg * Math.PI) / 180, 0.3);
    p.add("walls", arch(x - 8, y - 20, 16, y + 2)).add("glass", arch(x - 5, y - 16, 10, y)).add("glow", arch(x - 5, y - 16, 10, y));
  }
  p.lantern(cx, base - ry + 1, 12, 10, 12);
  return p.done();
}

/** The domed gallery in front of the vaulted hall, with a fountain on the quay before it. */
function gallery(): Bldg {
  const cx = 1405;
  const p = new Paint();
  p.add("walls", rect(1345, 632, 1465, QUAY)).add("shade", rect(1453, 632, 1465, QUAY));
  for (const x of [1360, 1397, 1434]) p.add("glass", arch(x, 644, 16, 690)).add("glow", arch(x, 644, 16, 690)).add("frame", `M${x + 8} 652 V690 M${x} 666 H${x + 16}`);
  p.add("walls", rect(1341, 626, 1469, 632)).add("trim", "M1343 619 H1467 M1341 632 H1469");
  for (let x = 1346; x <= 1464; x += 5) p.add("trim", `M${x} 619 V626`);
  p.add("walls", rect(1377, 606, 1433, 626)).add("shade", rect(1425, 606, 1433, 626));
  p.add("glass", arch(1386, 611, 6, 622), arch(1402, 611, 6, 622), arch(1418, 611, 6, 622));
  p.dome(cx, 606, 31, 30, [-0.55, 0, 0.55]).lantern(cx, 576, 10, 10, 12);
  return p.done();
}

/** A slender tower with stacked arched windows, a belfry and a cupola. */
function slenderTower(cx: number, top: number): Bldg {
  const p = new Paint();
  const w = 17;
  p.add("walls", rect(cx - w, top, cx + w, QUAY)).add("shade", rect(cx + w - 8, top, cx + w, QUAY)).add("hi", rect(cx - w + 3, top, cx - w + 8, QUAY));
  for (let y = top + 30; y < QUAY - 30; y += 58) p.add("glass", arch(cx - 6, y, 12, y + 36));
  p.add("walls", rect(cx - w - 4, top - 6, cx + w + 4, top));
  p.add("walls", rect(cx - w + 3, top - 34, cx + w - 3, top - 6)).add("glass", arch(cx - 8, top - 28, 6, top - 10), arch(cx + 2, top - 28, 6, top - 10));
  p.add("walls", rect(cx - w, top - 38, cx + w, top - 34));
  p.dome(cx, top - 38, 18, 22, [0]).lantern(cx, top - 60, 8, 9, 12);
  return p.done();
}

/** The chapel with its spire, at the village end of the quay. */
function chapel(): Bldg {
  const p = new Paint();
  p.add("walls", rect(764, 652, 812, QUAY)).add("shade", rect(804, 652, 812, QUAY));
  p.add("roof", "M760 652 L788 628 L816 652 Z");
  p.add("glass", "M782 668 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 Z").add("glass", arch(782, 680, 12, QUAY));
  p.add("walls", rect(781, 600, 795, 640)).add("shade", rect(790, 600, 795, 640));
  p.add("glass", arch(785, 606, 6, 620));
  p.add("roof", "M778 600 L788 546 L798 600 Z").add("trim", "M788 546 V534 M784 539 H792");
  return p.done();
}

/** A corner shop: two floors over a striped awning and lit shop windows. */
function shop(): { b: Bldg; stripes: string[] } {
  const p = new Paint();
  p.add("walls", rect(876, 628, 984, QUAY)).add("shade", rect(972, 628, 984, QUAY));
  p.add("roof", "M874 628 L880 614 H980 L986 628 Z");
  for (let x = 884; x < 972; x += 11) p.add("glass", rect(x, 638, x + 5, 650));
  p.add("glass", rect(882, 678, 978, 698)).add("glow", rect(882, 678, 978, 698)).add("frame", "M906 678 V698 M930 678 V698 M954 678 V698");
  p.add("trim", "M876 656 H984");
  const stripes: string[] = ["", ""];
  for (let k = 0; k < 10; k++) {
    const x0 = 878 + k * 10;
    const d = `M${x0} 662 H${x0 + 10} L${n(x0 + 10 + (x0 + 5 - 930) * 0.12)} 677 H${n(x0 + (x0 + 5 - 930) * 0.12)} Z`;
    stripes[k % 2] += ` ${d}`;
  }
  return { b: p.done(), stripes: stripes.map((d) => d.trim()) };
}

/** A hazy skyline far behind the quay. */
function farCity(rand: Rand) {
  let walls = "";
  let lit = "";
  for (let x = X0; x < X1; ) {
    const w = 18 + rand() * 30;
    const h = 16 + rand() * 34;
    const top = QUAY - 2 - h;
    walls += ` ${rect(x, top, x + w, QUAY)} M${n(x - 0.5)} ${n(top)} L${n(x + 2)} ${n(top - 5)} H${n(x + w - 2)} L${n(x + w + 0.5)} ${n(top)} Z`;
    if (rand() < 0.16) walls += ` ${domeShape(x + w / 2, top - 4, 7, 12)}`;
    else if (rand() < 0.08) walls += ` M${n(x + w / 2 - 3)} ${n(top - 4)} L${n(x + w / 2)} ${n(top - 30)} L${n(x + w / 2 + 3)} ${n(top - 4)} Z`;
    for (let wy = top + 5; wy < QUAY - 6; wy += 8) {
      for (let wx = x + 3; wx < x + w - 3; wx += 6) if (rand() < 0.2) lit += ` M${n(wx)} ${n(wy)} h2.2 v3.4 h-2.2 Z`;
    }
    x += w + 3 + rand() * 14;
  }
  return { walls: walls.trim(), lit: lit.trim() };
}

/** Cypresses between the buildings. */
function cypresses(xs: Array<[number, number]>): { dark: string; lit: string } {
  let dark = "";
  let lit = "";
  for (const [x, h] of xs) {
    const w = h * 0.17;
    dark += ` M${x} ${QUAY} C${n(x - w)} ${QUAY - 4} ${n(x - w * 1.1)} ${n(QUAY - h * 0.6)} ${x} ${QUAY - h} C${n(x + w * 1.1)} ${n(QUAY - h * 0.6)} ${n(x + w)} ${QUAY - 4} ${x} ${QUAY} Z`;
    lit += ` M${x} ${QUAY - 2} C${n(x - w * 0.9)} ${QUAY - 6} ${n(x - w)} ${n(QUAY - h * 0.6)} ${x} ${QUAY - h} C${n(x - w * 0.3)} ${n(QUAY - h * 0.6)} ${n(x - w * 0.3)} ${QUAY - 6} ${x} ${QUAY - 2} Z`;
  }
  return { dark: dark.trim(), lit: lit.trim() };
}

/** The tiered fountain in front of the gallery. */
function fountain(cx: number) {
  return {
    stone: [
      rect(cx - 22, QUAY - 7, cx + 22, QUAY), rect(cx - 3, QUAY - 18, cx + 3, QUAY - 7),
      `M${cx - 13} ${QUAY - 21} H${cx + 13} Q${cx + 9} ${QUAY - 16} ${cx} ${QUAY - 16} Q${cx - 9} ${QUAY - 16} ${cx - 13} ${QUAY - 21} Z`,
      rect(cx - 1.6, QUAY - 30, cx + 1.6, QUAY - 21),
    ].join(" "),
    jets: `M${cx} ${QUAY - 30} V${QUAY - 40} M${cx} ${QUAY - 38} Q${cx - 9} ${QUAY - 37} ${cx - 12} ${QUAY - 22} M${cx} ${QUAY - 38} Q${cx + 9} ${QUAY - 37} ${cx + 12} ${QUAY - 22} M${cx - 13} ${QUAY - 20} Q${cx - 19} ${QUAY - 16} ${cx - 21} ${QUAY - 8} M${cx + 13} ${QUAY - 20} Q${cx + 19} ${QUAY - 16} ${cx + 21} ${QUAY - 8}`,
  };
}

/* ---------------- Embankment, bridge and river ---------------- */

function embankment() {
  let niches = "";
  for (let x = X0 + 14; x < X1; x += 52) niches += ` ${arch(x, 746, 18, WATER)}`;
  let courses = "";
  for (const y of [724, 744, 760]) courses += ` M${X0} ${y} H${X1}`;
  return { coping: rect(X0, QUAY, X1, QUAY + 6), wall: rect(X0, QUAY + 6, X1, WATER), niches: niches.trim(), courses: courses.trim() };
}

/** The stone arch bridge: it comes from the near bank on the left and runs off to the right, shrinking with distance. */
function bridge() {
  const P0: XY = [210, 884];
  const C: XY = [820, 802];
  const P2: XY = [1760, 786];
  const B = (t: number): XY => [
    (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * C[0] + t * t * P2[0],
    (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * C[1] + t * t * P2[1],
  ];
  /** Parapet height, fascia depth and the drop to the water, all smaller with distance. */
  const par = (t: number) => 15 - 7 * t;
  const fascia = (t: number) => 20 - 10 * t;
  const water = (t: number) => 128 - 66 * t;
  const N = 80;
  const top: string[] = [];
  const parTop: string[] = [];
  const foot: string[] = [];
  const fasciaLine: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = B(t);
    top.push(`${n(x)} ${n(y)}`);
    parTop.push(`${n(x)} ${n(y - par(t))}`);
    foot.push(`${n(x)} ${n(y + water(t))}`);
    fasciaLine.push(`${n(x)} ${n(y + fascia(t))}`);
  }
  const body = `M${parTop.join(" L")} L${[...foot].reverse().join(" L")} Z`;
  const parapet = `M${parTop.join(" L")} L${[...top].reverse().join(" L")} Z`;
  // Arches between the piers; each opening shows the shadow under the bridge
  const PIERS = [0.02, 0.17, 0.33, 0.49, 0.64, 0.78, 0.91, 1.02];
  let openings = "";
  let rings = "";
  let cutwaters = "";
  for (let i = 1; i < PIERS.length; i++) {
    const a = PIERS[i - 1] ?? 0;
    const b = PIERS[i] ?? 1;
    const pa = (16 - 10 * a) / 2;
    const pb = (16 - 10 * b) / 2;
    const [xa, ya] = B(a);
    const [xb, yb] = B(b);
    const xl = xa + pa;
    const xr = xb - pb;
    const wa = ya + water(a);
    const wb = yb + water(b);
    const m = (a + b) / 2;
    const crown = B(m)[1] + fascia(m) + 3;
    const span = xr - xl;
    const spring = Math.min(wa, wb) - Math.max(6, (Math.min(wa, wb) - crown) * 0.42);
    const k = spring + (crown - spring) / 0.75;
    openings += ` M${n(xl)} ${n(wa + 2)} L${n(xl)} ${n(spring)} C${n(xl)} ${n(k)} ${n(xr)} ${n(k)} ${n(xr)} ${n(spring)} L${n(xr)} ${n(wb + 2)} Z`;
    const g = Math.max(2.2, span * 0.04);
    rings += ` M${n(xl - g)} ${n(spring)} C${n(xl - g)} ${n(k - g * 1.3)} ${n(xr + g)} ${n(k - g * 1.3)} ${n(xr + g)} ${n(spring)}`;
    if (i < PIERS.length - 1) {
      const [xp, yp] = B(b);
      const w = 16 - 10 * b;
      cutwaters += ` ${rect(xp - w / 2, yp + water(b) - (water(b) - fascia(b)) * 0.55, xp + w / 2, yp + water(b) + 2)}`;
    }
  }
  // Lamps standing on the parapet
  const lamps = [0.1, 0.25, 0.41, 0.565, 0.71, 0.845, 0.96].map((t) => {
    const [x, y] = B(t);
    return { x: n(x), y: n(y - par(t)), h: n(44 - 26 * t), r: n(4.6 - 2.4 * t) };
  });
  return {
    body,
    parapet,
    coping: `M${parTop.join(" L")}`,
    fascia: `M${fasciaLine.join(" L")}`,
    openings: openings.trim(),
    rings: rings.trim(),
    cutwaters: cutwaters.trim(),
    lamps,
  };
}

/** The near bank on the left where the bridge lands; the cliff covers most of it. */
const NEAR_BANK = `M${X0} ${H} V870 C-300 858 40 860 230 878 C330 888 420 920 520 ${H} Z`;

/* ---------------- Sky, water and light ---------------- */

export interface Spark { x: number; y: number; r: number; dur: number; delay: number }
export interface Dash { x: number; y: number; w: number; dur: number; delay: number }

function buildScene() {
  const r = seeded(1847);

  const stars: Spark[] = Array.from({ length: 120 }, () => ({
    x: n(X0 + r() * (X1 - X0)), y: n(r() * 620), r: n(0.6 + r() * 1.2), dur: n(3 + r() * 6), delay: n(-r() * 8),
  }));
  const sparkles: Spark[] = ([[930, 120], [1380, 60], [610, 230], [1700, 180], [250, 120], [1120, 210], [1880, 90]] as const).map(([x, y]) => ({
    x, y, r: n(4 + r() * 4), dur: n(4 + r() * 4), delay: n(-r() * 6),
  }));
  const clouds: Cloud[] = ([
    [180, 150, 260, 34, 30, 120],
    [690, 170, 300, 46, -36, 140],
    [1210, 236, 340, 60, 40, 130],
    [1640, 190, 280, 44, -30, 110],
    [-260, 210, 300, 40, 26, 125],
    [2000, 260, 260, 40, -24, 115],
    [450, 330, 150, 22, 20, 95],
  ] as const).map(([x, y, w, h, drift, dur]) => ({ x, y, drift, dur, ...cloud(r, w, h) }));

  // Hazy far range: kept low behind the text column, taller toward the edges
  const far: Array<[number, number, number, number]> = [];
  for (let x = X0; x < X1 + 80; ) {
    const low = x > 200 && x < 860;
    far.push([n(x), n((low ? 560 : 430) + r() * 80), n(110 + r() * 90), n(110 + r() * 90)]);
    x += 120 + r() * 110;
  }
  const farRange = range(r, far, 724, 470);
  const main = range(r, [
    [-430, 420, 270, 250], [-170, 492, 230, 250], [40, 520, 240, 270], [340, 612, 180, 190], [610, 592, 190, 200],
    [1035, 330, 340, 310], [1300, 476, 160, 140], [1520, 228, 300, 330], [1830, 356, 240, 230], [2090, 300, 270, 260],
  ], 736, 486);

  const shimmer: Dash[] = Array.from({ length: 120 }, () => {
    const y = WATER + 6 + r() * (H - WATER - 10);
    const t = (y - WATER) / (H - WATER);
    return { x: n(X0 + r() * (X1 - X0)), y: n(y), w: n((10 + r() * 50) * (0.5 + t)), dur: n(4 + r() * 6), delay: n(-r() * 10) };
  });
  // Reflections of the quay lamps and lit windows: short dashes stacked under each light
  const lampsX = [716, 846, 1004, 1120, 1170, 1338, 1478, 1590, 1720, 1880, 2040, 560, 400];
  const reflections: Dash[] = [];
  for (const lx of lampsX) {
    for (let k = 0; k < 7; k++) {
      const y = WATER + 8 + k * 11 + r() * 5;
      reflections.push({ x: n(lx - 6 + r() * 4), y: n(y), w: n(6 + r() * 9 - k * 0.5), dur: n(3 + r() * 4), delay: n(-r() * 6) });
    }
  }
  const shop1 = shop();

  return {
    stars,
    sparkles,
    clouds,
    farRange,
    main,
    hills: hills(),
    hillPines: pines(r, 140, [X0 + 20, X1 - 20], hillTop, [4, 40], [10, 18]),
    farCity: farCity(r),
    /** Buildings, back to front */
    city: [
      blocks(r, [[1556, QUAY, 70, 120, "corner"], [1630, QUAY, 52, 96], [1686, QUAY, 64, 132, "centre"], [1756, QUAY, 48, 88], [1808, QUAY, 70, 116, "corner"], [1884, QUAY, 56, 104], [1946, QUAY, 66, 128, "centre"], [2018, QUAY, 52, 92], [2076, QUAY, 70, 120, "corner"], [2152, QUAY, 60, 100]]),
      blocks(r, [[990, QUAY, 40, 70], [700, QUAY, 54, 62], [820, QUAY, 48, 54, "corner"], [596, QUAY, 52, 50], [530, QUAY, 60, 44]]),
      clockTower(),
      vaultHall(),
      slenderTower(1532, 486),
      slenderTower(1846, 520),
      roundTower(),
      pavilion(),
      gallery(),
      chapel(),
      shop1.b,
    ],
    awning: shop1.stripes,
    clock: { cx: 1213, cy: 390, r: 10 },
    cypress: cypresses([[1166, 70], [1176, 52], [1337, 62], [1478, 58], [1012, 40]]),
    fountain: fountain(1405),
    lamps: lampsX.map((x) => ({ x, y: QUAY })),
    embankment: embankment(),
    bridge: bridge(),
    nearBank: NEAR_BANK,
    shimmer,
    reflections,
  };
}

export const scene = buildScene();
export type Scene = typeof scene;
