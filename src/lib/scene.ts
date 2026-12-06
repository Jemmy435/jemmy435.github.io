/**
 * Geometry for the hero scene: a lake city at the foot of the mountains,
 * drawn as flat layered shapes. An original composition: a glass-vaulted
 * hall across turquoise water, a snow-capped massif with alpine meadows and
 * pines, limestone blocks with mansard roofs and blue domes on a green hill, a
 * clock tower and an iron radio mast, a monument on the headland sending a beam
 * of light into the sky, a curved water bridge with a tram, a waterworks tower,
 * and a lakeside promenade with ornate lamps, lavender, a fountain and people.
 *
 * The main building is an original Art Deco civic hall with a stepped tower.
 *
 * Coordinates live in a 1600 × 900 box. The scene shows y 210–900; the sky
 * above it is the hero's own. Mountains, shore, lake and promenade carry on
 * from x -600 to 2200 for screens wider than the box. The far shore meets the lake at y 660, the lake
 * runs to 816, then the promenade. Built once from a fixed seed so the server
 * and the browser draw the same picture.
 */

export const W = 1600;
export const H = 900;
export const TOP = 210;
export const SHORE = 660;
export const LAKE_END = 816;
export const FLOOR = 844;
/** Centre line of the palace. */
export const PALACE_X = 1010;
/** The land, lake and promenade run on past the box so very wide screens stay filled. */
export const X0 = -600;
export const X1 = 2200;

type Pt = readonly [number, number];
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
const at = <T>(list: readonly T[], i: number): T => list[i] as T;

export interface Rect { x: number; y: number; w: number; h: number }
export interface Flicker extends Rect { dur: number; delay: number }
export interface Spark { x: number; y: number; r: number; dur: number; delay: number }
export interface Dash { x: number; y: number; w: number; dur: number; delay: number }
export interface Puff { cx: number; cy: number; r: number }
export interface Cloud { x: number; y: number; puffs: Puff[]; drift: number; dur: number }

/** A row of overlapping circles whose bottoms are cut flat at y = 0, tallest in the middle. */
function puffs(rand: Rand, width: number, height: number): Puff[] {
  const out: Puff[] = [];
  let x = -width / 2;
  while (x < width / 2) {
    const t = (x + width / 2) / width;
    const r = n(height * (0.42 + 0.58 * Math.sin(Math.PI * t)) * (0.8 + rand() * 0.35));
    out.push({ cx: n(x + r * 0.45), cy: n(-r * 0.45), r });
    x += r * (0.7 + rand() * 0.35);
  }
  return out;
}

/* ---------------- Mountains ---------------- */

const FAR: Pt[] = [
  [-600, 452], [-520, 420], [-440, 452], [-350, 400], [-260, 440], [-170, 414], [-90, 470], [40, 498], [120, 512],
  [250, 460], [330, 484], [430, 450], [530, 492], [640, 456], [730, 476], [830, 406], [890, 428], [970, 380],
  [1050, 426], [1130, 404], [1210, 440], [1300, 362], [1360, 390], [1430, 328], [1510, 384], [1570, 364],
  [1660, 410], [1740, 372], [1820, 416], [1910, 352], [1990, 396], [2080, 366], [2150, 408], [2200, 392],
];
const MID: Pt[] = [
  [-600, 570], [-500, 552], [-410, 580], [-310, 546], [-220, 578], [-120, 560], [-40, 600], [60, 580], [150, 592],
  [250, 558], [340, 586], [440, 568], [540, 594], [640, 568], [740, 598], [830, 574], [920, 600], [1000, 588],
  [1080, 606], [1180, 592], [1260, 568], [1340, 550], [1420, 576], [1500, 558], [1580, 582], [1660, 566],
  [1760, 590], [1850, 556], [1950, 584], [2050, 560], [2150, 586], [2200, 574],
];

/** The great massif in the middle distance: three sharp peaks over lower shoulders. */
const MASSIF: Pt[] = [
  [360, 640], [430, 560], [500, 506], [560, 404], [604, 438], [650, 330], [700, 376], [760, 238], [800, 302],
  [842, 270], [884, 290], [932, 362], [980, 346], [1040, 424], [1110, 488], [1200, 640],
];

/** Height of a ridge line at x, read off its points. */
function lineY(pts: readonly Pt[], x: number): number {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = at(pts, i - 1);
    const [x1, y1] = at(pts, i);
    if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return at(pts, pts.length - 1)[1];
}

/** Gullies running down from each summit. */
function crags(pts: readonly Pt[]): string {
  return summits(pts)
    .map(({ p: [x, y] }) => {
      const h = SHORE - y;
      return `M${x} ${y + 6} L${n(x - 8)} ${n(y + h * 0.22)} L${n(x - 4)} ${n(y + h * 0.38)} M${n(x + 6)} ${n(y + h * 0.12)} L${n(x + 16)} ${n(y + h * 0.3)} L${n(x + 12)} ${n(y + h * 0.46)}`;
    })
    .join(" ");
}

/** An alpine meadow: a band with a rolling top edge, clipped to the mountain it covers. */
function meadow(x0: number, x1: number, top: number, amp: number): string {
  let d = `M${x0} ${SHORE}`;
  for (let x = x0; x <= x1; x += 16) d += ` L${x} ${n(top + amp * Math.sin(x * 0.021) + amp * 0.6 * Math.sin(x * 0.057 + 1.3))}`;
  return `${d} L${x1} ${SHORE} Z`;
}

/** Pines: dark two-tier cones with a sunlit left half. */
function pines(rand: Rand, count: number, xs: [number, number], ground: (x: number) => number, depth: [number, number], size: [number, number]) {
  let dark = "";
  let lit = "";
  const trees: Array<[number, number, number]> = [];
  for (let i = 0; i < count; i++) {
    const x = xs[0] + rand() * (xs[1] - xs[0]);
    const y = ground(x) + depth[0] + rand() * (depth[1] - depth[0]);
    trees.push([n(x), n(y), n(size[0] + rand() * (size[1] - size[0]))]);
  }
  trees.sort((a, b) => a[1] - b[1]);
  for (const [x, y, h] of trees) {
    dark += ` M${x} ${n(y - h)} L${n(x + h * 0.3)} ${n(y - h * 0.48)} L${n(x + h * 0.17)} ${n(y - h * 0.48)} L${n(x + h * 0.38)} ${y} L${n(x - h * 0.38)} ${y} L${n(x - h * 0.17)} ${n(y - h * 0.48)} L${n(x - h * 0.3)} ${n(y - h * 0.48)} Z`;
    lit += ` M${x} ${n(y - h)} L${n(x - h * 0.3)} ${n(y - h * 0.48)} L${n(x - h * 0.17)} ${n(y - h * 0.48)} L${n(x - h * 0.38)} ${y} L${x} ${y} Z`;
  }
  return { dark: dark.trim(), lit: lit.trim() };
}

function range(pts: readonly Pt[]): string {
  const first = at(pts, 0);
  const last = at(pts, pts.length - 1);
  return `M${first[0]} ${SHORE} ` + pts.map(([x, y]) => `L${x} ${y}`).join(" ") + ` L${last[0]} ${SHORE} Z`;
}

function summits(pts: readonly Pt[]) {
  const out: Array<{ p: Pt; prev: Pt; next: Pt }> = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = at(pts, i);
    const prev = at(pts, i - 1);
    const next = at(pts, i + 1);
    if (p[1] < prev[1] && p[1] < next[1]) out.push({ p, prev, next });
  }
  return out;
}

/** The sunlit left face of each peak, split from the shade by a ragged ridge. */
function litFaces(pts: readonly Pt[]): string {
  return summits(pts)
    .map(({ p: [x, y], prev: [px, py] }) => {
      const d = py - y;
      return `M${x} ${y} L${n(x + 3)} ${n(y + d * 0.35)} L${n(x - 2)} ${n(y + d * 0.7)} L${n(x + 4)} ${n(y + d * 1.1)} L${px} ${py} Z`;
    })
    .join(" ");
}

/** Snow on the peaks taller than `above`. */
function snow(pts: readonly Pt[], above: number): string {
  return summits(pts)
    .filter(({ p }) => p[1] < above)
    .map(({ p: [x, y], prev: [px, py], next: [nx, ny] }) => {
      const lx = x + (px - x) * 0.3;
      const ly = y + (py - y) * 0.3;
      const rx = x + (nx - x) * 0.24;
      const ry = y + (ny - y) * 0.24;
      const j = (t: number, dy: number) => `${n(lx + (rx - lx) * t)} ${n(ly + (ry - ly) * t + dy)}`;
      return `M${x} ${y} L${n(lx)} ${n(ly)} L${j(0.25, 5)} L${j(0.45, -1)} L${j(0.62, 6)} L${j(0.8, 1)} L${n(rx)} ${n(ry)} Z`;
    })
    .join(" ");
}

/** Rim light along each summit, for the night sky to catch. */
function rims(pts: readonly Pt[]): string {
  return summits(pts)
    .map(({ p: [x, y], prev: [px, py], next: [nx, ny] }) =>
      `M${n(x + (px - x) * 0.4)} ${n(y + (py - y) * 0.4)} L${x} ${y} L${n(x + (nx - x) * 0.3)} ${n(y + (ny - y) * 0.3)}`)
    .join(" ");
}

/** Wooded shore: rounded tree crowns along a base line. */
function treeline(rand: Rand, base: number, hMin: number, hMax: number): string {
  let d = `M${X0} ${SHORE} V${base}`;
  for (let x = X0; x < X1; ) {
    const w = 14 + rand() * 26;
    const h = hMin + rand() * (hMax - hMin);
    d += ` Q${n(x + w / 2)} ${n(base - h * 2)} ${n(x + w)} ${base}`;
    x += w;
  }
  return `${d} V${SHORE} Z`;
}

/* ---------------- The civic tower ---------------- */

/**
 * An Art Deco civic hall on the water: a stepped tower with a gilded crown and
 * spire over a glazed central hall, colonnaded wings, stepped end pavilions and
 * two lamp pylons, all on a broad plinth with a stair down to the lake.
 */
function palace() {
  const c = PALACE_X;
  const R = (x0: number, y0: number, x1: number, y1: number) => `M${x0} ${y1} V${y0} H${x1} V${y1} Z`;
  const walls: string[] = [];
  const shade: string[] = [];
  const glass: string[] = [];
  const mullions: string[] = [];
  const windows: string[] = [];
  const trims: string[] = [];
  const gold: string[] = [];

  // Plinth and the stair to the water
  walls.push(R(c - 196, 646, c + 196, SHORE));
  shade.push(R(c - 196, 655, c + 196, SHORE));
  for (let i = 0; i < 4; i++) trims.push(`M${c - 44 + i * 5} ${648 + i * 3} H${c + 44 - i * 5}`);

  // Colonnaded wings: pilasters with tall windows between, an attic and a balustrade
  for (const side of [-1, 1]) {
    const inner = c + side * 72;
    const outer = c + side * 172;
    const [x0, x1] = side < 0 ? [outer, inner] : [inner, outer];
    walls.push(R(x0, 592, x1, 646), R(x0 - 2, 586, x1 + 2, 592));
    for (let x = x0 + 4; x + 8 <= x1 - 3; x += 14) {
      windows.push(`M${x + 2} 640 V606 L${x + 6} 601 L${x + 10} 606 V640 Z`);
      shade.push(R(x - 2, 598, x + 1, 644));
    }
    for (let x = x0 + 2; x <= x1 - 2; x += 5) trims.push(`M${x} 586 V581`);
    trims.push(`M${x0 - 2} 581 H${x1 + 2}`, `M${x0} 598 H${x1}`);

    // Stepped end pavilion
    const p0 = side < 0 ? outer - 26 : outer;
    walls.push(R(p0, 566, p0 + 26, 646), R(p0 + 3, 556, p0 + 23, 566), R(p0 + 7, 548, p0 + 19, 556));
    windows.push(R(p0 + 9, 574, p0 + 17, 600), R(p0 + 9, 610, p0 + 17, 636));
    trims.push(`M${p0} 566 H${p0 + 26} M${p0 + 3} 556 H${p0 + 23}`, `M${p0 + 13} 548 V538`);

    // Lamp pylon rising from the wing roof
    const px = c + side * 120;
    walls.push(`M${px - 5} 586 V532 L${px} 524 L${px + 5} 532 V586 Z`);
    trims.push(`M${px - 5} 560 H${px + 5} M${px - 5} 540 H${px + 5}`);
  }

  // Central hall: pilasters framing tall glazing, a chevron-headed portal
  walls.push(R(c - 72, 556, c + 72, 646), R(c - 77, 550, c + 77, 556));
  for (let k = 0; k < 5; k++) {
    const x = c - 62 + k * 26;
    if (k === 2) continue;
    glass.push(`M${x} 634 V572 L${x + 7} 565 L${x + 14} 572 V634 Z`);
    mullions.push(`M${x + 7} 568 V634 M${x} 590 H${x + 14} M${x} 612 H${x + 14}`);
  }
  glass.push(`M${c - 16} 646 V606 L${c} 592 L${c + 16} 606 V646 Z`);
  mullions.push(`M${c} 596 V646 M${c - 16} 622 H${c + 16}`);
  trims.push(`M${c - 77} 550 H${c + 77}`, `M${c - 72} 562 H${c + 72}`);

  // The tower: three setbacks, each with vertical glazing
  const tiers: Array<[number, number, number, number]> = [
    [48, 514, 550, 6], [36, 484, 514, 4], [25, 458, 484, 2],
  ];
  for (const [half, top, bottom, strips] of tiers) {
    walls.push(R(c - half, top, c + half, bottom));
    shade.push(R(c + half - 6, top, c + half, bottom));
    const gap = (half * 2) / (strips + 1);
    for (let k = 1; k <= strips; k++) {
      const x = n(c - half + gap * k - 2.5);
      glass.push(R(x, top + 6, n(x + 5), bottom - 5));
    }
    trims.push(`M${c - half - 2} ${top} H${c + half + 2}`);
  }

  // Gilded crown: stepped fins fanning out, then the spire and a star
  walls.push(`M${c - 17} 458 V447 L${c - 11} 440 H${c + 11} L${c + 17} 447 V458 Z`);
  for (const k of [-12, -6, 0, 6, 12]) gold.push(`M${c + k - 1.2} 458 L${c + k * 1.25} ${446 - (12 - Math.abs(k)) * 0.6} L${c + k + 1.2} 458 Z`);
  gold.push(`M${c - 3} 440 L${c} 414 L${c + 3} 440 Z`);

  const pennants = `M${c - 172 - 13} 538 l10 3 l-10 3 Z M${c + 172 + 13} 538 l10 3 l-10 3 Z`;
  // A row of lit fountain jets along the front of the plinth
  let jets = "";
  for (let k = -6; k <= 6; k++) {
    if (Math.abs(k) < 2) continue;
    const x = c + k * 24;
    jets += ` M${x} 646 V${626 - (k % 2 === 0 ? 8 : 0)}`;
  }
  return {
    walls: walls.join(" "),
    shade: shade.join(" "),
    glass: glass.join(" "),
    mullions: mullions.join(" "),
    windows: windows.join(" "),
    trims: trims.join(" "),
    gold: gold.join(" "),
    pennants,
    jets: jets.trim(),
    lamps: [{ x: c - 120, y: 522 }, { x: c + 120, y: 522 }],
    star: { x: c, y: 411 },
  };
}

/* ---------------- Belle Époque blocks ---------------- */

export interface Block { walls: string; roofs: string; domes: string; trims: string; windows: string; lit: string; flicker: Flicker[] }

/**
 * Limestone apartment blocks with zinc mansard roofs, dormers, a cornice and a
 * balcony line, some crowned with a blue dome on the corner or in the middle.
 */
function blocks(rand: Rand, specs: Array<[number, number, number, number, ("corner" | "centre")?]>, litShare = 0.5): Block {
  let walls = "";
  let roofs = "";
  let domes = "";
  let trims = "";
  let windows = "";
  let lit = "";
  const flicker: Flicker[] = [];
  for (const [x, base, w, h, dome] of specs) {
    const top = base - h;
    const rh = Math.min(13, Math.max(7, w * 0.26));
    const eave = top - 2;
    walls += ` M${x} ${base} V${top} H${x + w} V${base} Z M${x - 1.5} ${top} h${w + 3} v-2 h${-(w + 3)} Z`;
    roofs += ` M${x - 1} ${eave} L${x + 3} ${n(eave - rh)} H${x + w - 3} L${x + w + 1} ${eave} Z`;
    // Dormers on the roof
    for (let dx = x + 5; dx <= x + w - 9; dx += 9) {
      const dy = n(eave - rh * 0.62);
      roofs += ` M${dx} ${n(dy + 4.5)} V${dy} L${dx + 2} ${n(dy - 1.8)} L${dx + 4} ${dy} V${n(dy + 4.5)} Z`;
    }
    trims += ` M${x} ${n(top + 10.5)} H${x + w}`;
    if (dome === "corner") {
      const cx = x + w - 7;
      const dt = n(eave - rh);
      walls += ` M${cx - 5} ${dt} V${dt - 4} H${cx + 5} V${dt} Z`;
      domes += ` M${cx - 6} ${dt - 4} Q${cx} ${dt - 16} ${cx + 6} ${dt - 4} Z`;
      trims += ` M${cx} ${dt - 12} V${dt - 17}`;
    } else if (dome === "centre") {
      const cx = n(x + w / 2);
      const dt = n(eave - rh);
      walls += ` M${n(cx - 9)} ${dt} V${dt - 6} H${n(cx + 9)} V${dt} Z`;
      domes += ` M${n(cx - 11)} ${dt - 6} C${n(cx - 11)} ${dt - 20} ${n(cx - 4)} ${dt - 24} ${cx} ${dt - 24} C${n(cx + 4)} ${dt - 24} ${n(cx + 11)} ${dt - 20} ${n(cx + 11)} ${dt - 6} Z`;
      trims += ` M${cx} ${dt - 24} V${dt - 31} M${n(cx - 11)} ${dt - 6} H${n(cx + 11)}`;
    }
    // Tall windows, floor by floor
    for (let wy = top + 4; wy < base - 9; wy += 9) {
      for (let wx = x + 3.5; wx < x + w - 5; wx += 6.5) {
        const win = `M${n(wx)} ${n(wy)} h3.2 v5.4 h-3.2 Z`;
        windows += ` ${win}`;
        const roll = rand();
        if (roll < 0.1) flicker.push({ x: n(wx), y: n(wy), w: 3.2, h: 5.4, dur: n(12 + rand() * 16), delay: n(-rand() * 20) });
        else if (roll < litShare) lit += ` ${win}`;
      }
    }
  }
  return { walls: walls.trim(), roofs: roofs.trim(), domes: domes.trim(), trims: trims.trim(), windows: windows.trim(), lit: lit.trim(), flicker };
}

/* ---------------- Waterfront and the waterworks tower ---------------- */

function waterfront(rand: Rand) {
  const tower = {
    body: `M1252 ${SHORE} V594 Q1264 584 1276 594 V${SHORE} Z`,
    bands: "M1252 608 H1276 M1252 624 H1276 M1252 640 H1276 M1258 594 V658 M1270 594 V658",
    core: "M1264 656 V598",
    mast: "M1264 586 V568",
    tip: { x: 1264, y: 566 },
  };
  return { ...blocks(rand, [[1226, SHORE, 22, 38, "corner"], [1280, SHORE, 26, 28]], 0.6), tower };
}

/* ---------------- Hillside town on stone terraces ---------------- */

const HILL: Pt[] = [[1286, 660], [1340, 632], [1400, 611], [1460, 599], [1530, 589], [1652, 566], [1800, 552], [2000, 540], [2210, 530]];
function hillY(x: number): number {
  for (let i = 1; i < HILL.length; i++) {
    const [x0, y0] = at(HILL, i - 1);
    const [x1, y1] = at(HILL, i);
    if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return at(HILL, HILL.length - 1)[1];
}

function town(rand: Rand) {
  const hill = `M1286 ${SHORE} C1328 630 1392 607 1460 599 S1590 582 1652 566 L1800 552 L2000 540 L2210 530 V${SHORE} Z`;
  // Retaining wall along the quay, with an arcade
  const quay = `M1300 ${SHORE} V646 H2210 V${SHORE} Z`;
  let quayArches = "";
  for (let x = 1312; x < 2200; x += 16) quayArches += ` M${x} ${SHORE} V653 A4 4 0 0 1 ${x + 8} 653 V${SHORE} Z`;
  // A ledge partway up the terraces
  let ledges = "";
  for (let x = 1330; x < 2200; x += 6) ledges += `${x === 1330 ? "M" : " L"}${x} ${n(hillY(x) + 22)}`;
  const on = (x: number, w: number) => n(hillY(x + w) + 6);
  const spec: Array<[number, number, number, number, ("corner" | "centre")?]> = (
    [
      [1300, 34, 30], [1338, 40, 40, "corner"], [1382, 36, 34], [1456, 42, 44], [1502, 46, 50, "centre"], [1582, 52, 42, "corner"],
      // Further along, for very wide screens
      [1640, 44, 40], [1690, 52, 50, "corner"], [1748, 40, 36], [1794, 56, 56, "centre"], [1856, 44, 40], [1906, 50, 46, "corner"],
      [1962, 42, 38], [2010, 54, 50], [2070, 46, 42, "corner"], [2122, 60, 48],
    ] as Array<[number, number, number, ("corner" | "centre")?]>
  ).map(([x, w, h, d]) => [x, on(x, w), w, h, d]);
  const b = blocks(rand, spec, 0.55);

  // Clock tower with a blue dome and lantern
  const tb = n(hillY(1440) + 6);
  const tower = `M1430 ${tb} V522 H1450 V${tb} Z M1428 522 h24 v-3 h-24 Z M1432 519 V506 H1448 V519 Z`;
  const towerDome = "M1430 506 C1430 494 1435 489 1440 489 C1445 489 1450 494 1450 506 Z";
  const towerTrim = "M1440 489 V478 M1437 482 H1443 M1430 506 H1450";
  const belfry = "M1436 518 V511 A4 4 0 0 1 1444 511 V518 Z";
  const clock = { cx: 1440, cy: 538, r: 6.5 };

  // Iron lattice mast with a beacon
  const mx = 1563;
  const mb = n(hillY(mx) + 4);
  const top = 428;
  const half = 11;
  const xl = (y: number) => mx - half + ((mb - y) / (mb - top)) * (half - 2);
  const xr = (y: number) => mx + half - ((mb - y) / (mb - top)) * (half - 2);
  let mast = `M${n(xl(mb))} ${mb} L${n(xl(top))} ${top} M${n(xr(mb))} ${mb} L${n(xr(top))} ${top} M${n(xl(top))} ${top} H${n(xr(top))}`;
  for (let y = mb; y > top + 1; y -= 16) {
    const y2 = Math.max(top, y - 16);
    mast += ` M${n(xl(y))} ${n(y)} L${n(xr(y2))} ${n(y2)} M${n(xr(y))} ${n(y)} L${n(xl(y2))} ${n(y2)}`;
  }
  mast += ` M${mx} ${top} V${top - 18}`;

  return {
    hill, quay, quayArches: quayArches.trim(), ledges,
    ...b,
    walls: `${b.walls} ${tower}`,
    domes: `${b.domes} ${towerDome}`,
    trims: `${b.trims} ${towerTrim}`,
    belfry, clock, mast,
    tip: { x: mx, y: top - 21 },
  };
}

/* ---------------- Distant city along the far shore ---------------- */

function distantCity(rand: Rand) {
  let walls = "";
  let roofs = "";
  let lit = "";
  for (let x = X0; x < X1; ) {
    const w = 16 + rand() * 26;
    const h = 12 + rand() * 26;
    const top = 656 - h;
    const rh = 4 + rand() * 4;
    walls += ` M${n(x)} 656 V${n(top)} H${n(x + w)} V656 Z`;
    roofs += ` M${n(x - 0.5)} ${n(top)} L${n(x + 2)} ${n(top - rh)} H${n(x + w - 2)} L${n(x + w + 0.5)} ${n(top)} Z`;
    if (rand() < 0.14) {
      const cx = x + w / 2;
      roofs += ` M${n(cx - 6)} ${n(top - rh)} Q${n(cx)} ${n(top - rh - 13)} ${n(cx + 6)} ${n(top - rh)} Z`;
    }
    for (let wy = top + 4; wy < 650; wy += 7) {
      for (let wx = x + 3; wx < x + w - 3; wx += 5) if (rand() < 0.18) lit += ` M${n(wx)} ${n(wy)} h2 v3 h-2 Z`;
    }
    x += w + 2 + rand() * 10;
  }
  return { walls: walls.trim(), roofs: roofs.trim(), lit: lit.trim() };
}

/* ---------------- Monument on the headland ---------------- */

/** A column on a stepped base, crowned with a gilded armillary sphere that sends a beam of light up. */
function monument() {
  const x = 109;
  return {
    rock: `M8 ${SHORE} L30 646 L52 636 L70 616 L84 604 H134 L150 614 L172 628 L200 640 L232 652 L250 ${SHORE} Z`,
    rockLit: "M30 646 L52 636 L70 616 L84 604 H100 L86 622 L64 640 L44 652 Z",
    grass: "M84 604 H134 L150 614 L160 621 Q120 612 84 610 L70 616 Z",
    base: `M${x - 22} 606 V598 H${x + 22} V606 Z M${x - 15} 598 V591 H${x + 15} V598 Z`,
    column: `M${x - 6.5} 591 L${x - 5} 528 H${x + 5} L${x + 6.5} 591 Z M${x - 9} 528 V523 H${x + 9} V528 Z M${x - 7} 595 h14 v-1.5 h-14 Z`,
    flutes: `M${x - 2.2} 589 V531 M${x + 2.2} 589 V531`,
    sphere: { x, y: 510, r: 10 },
    beam: { x, y: 512 },
  };
}

/* ---------------- Curved water bridge with a tram ---------------- */

function bridge() {
  const [ax, ay] = [-90, 768];
  const [cx, cy] = [420, 636];
  const [bx, by] = [836, 610];
  const B = (t: number): [number, number] => [
    (1 - t) ** 2 * ax + 2 * (1 - t) * t * cx + t * t * bx,
    (1 - t) ** 2 * ay + 2 * (1 - t) * t * cy + t * t * by,
  ];
  const thick = (t: number) => 26 - 20 * t;
  const PIERS = [0.02, 0.17, 0.32, 0.47, 0.62, 0.77, 0.9];
  /** 0 at a pier, 1 at mid-span: the underside arches up between piers. */
  const span = (t: number) => {
    for (let i = 1; i < PIERS.length; i++) {
      const a = PIERS[i - 1] as number;
      const b = PIERS[i] as number;
      if (t <= b) return Math.sin((Math.PI * Math.max(0, t - a)) / (b - a));
    }
    return Math.sin((Math.PI * (t - 0.9)) / 0.13);
  };
  const N = 96;
  const top: string[] = [];
  const bottom: string[] = [];
  const rail: string[] = [];
  const channel: string[] = [];
  let posts = "";
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = B(t);
    const d = thick(t);
    const arch = (16 - 11 * t) * (1 - span(t));
    top.push(`${n(x)} ${n(y)}`);
    bottom.push(`${n(x)} ${n(y + d * 0.55 + arch)}`);
    rail.push(`${n(x)} ${n(y - d * 0.4)}`);
    channel.push(`${n(x)} ${n(y + d * 0.14)}`);
    if (i % 3 === 0) posts += ` M${n(x)} ${n(y - d * 0.4)} V${n(y)}`;
  }
  const deck = `M${top.join(" L")} L${[...bottom].reverse().join(" L")} Z`;
  const band = `M${top.join(" L")} L${channel.slice().reverse().join(" L")} Z`;
  let piers = "";
  let pierShadows = "";
  for (const t of PIERS.slice(1)) {
    const [x, y] = B(t);
    const d = thick(t);
    const w = 13 - 9 * t;
    const head = y + d * 0.55 + (16 - 11 * t);
    const foot = 808 - 142 * t;
    piers += ` M${n(x - w / 2)} ${n(foot)} V${n(head)} H${n(x + w / 2)} V${n(foot)} Z M${n(x - w * 0.85)} ${n(foot)} h${n(w * 1.7)} v${n(-3 + 2 * t)} h${n(-w * 1.7)} Z`;
    pierShadows += ` M${n(x - w / 2)} ${n(foot)} V${n(foot + (foot - head) * 0.45)} H${n(x + w / 2)} V${n(foot)} Z`;
  }
  // Lamps along the rail
  const lamps = [0.12, 0.27, 0.42, 0.57, 0.72, 0.86].map((t) => {
    const [x, y] = B(t);
    const d = thick(t);
    return { x: n(x), y: n(y - d * 0.4), h: n(14 - 9 * t) };
  });
  return {
    deck,
    band,
    rail: `M${rail.join(" L")}`,
    posts: posts.trim(),
    channel: `M${channel.join(" L")}`,
    piers: piers.trim(),
    pierShadows: pierShadows.trim(),
    lamps,
    /** The tram's route along the channel */
    route: `M${channel.slice(4, -6).join(" L")}`,
  };
}

/* ---------------- Promenade ---------------- */

function promenade() {
  let balusters = "";
  for (let x = X0 + 4; x < X1; x += 12) balusters += ` M${x} 823 h5 v15 h-5 Z`;
  const planter = (x: number) => ({
    box: `M${x - 12} 852 V842 H${x + 12} V852 Z M${x - 13.5} 842 h27 v-2 h-27 Z`,
    hedge: `M${x - 11} 840 V834 Q${x - 11} 827 ${x - 4} 827 H${x + 4} Q${x + 11} 827 ${x + 11} 834 V840 Z`,
  });
  const planters = [-270, 214, 262, 398, 916, 1098, 1302, 1852].map(planter);
  return {
    coping: `M${X0} 816 H${X1} V823 H${X0} Z`,
    baseRail: `M${X0} 838 H${X1} V${FLOOR} H${X0} Z`,
    balusters: balusters.trim(),
    floor: `M${X0} ${H} V${FLOOR} H${X1} V${H} Z`,
    joints: `M${X0} 864 H${X1} M${X0} 884 H${X1}`,
    lamps: [-410, -130, 170, 452, 830, 1200, 1432, 1730, 2010],
    /** Grand candelabra framing the view, in the foreground */
    candelabra: [58, 1542],
    planterBoxes: planters.map((p) => p.box).join(" "),
    hedges: planters.map((p) => p.hedge).join(" "),
    fountain: {
      stone: [
        "M552 876 H728 V882 H721 L715 897 H565 L559 882 H552 Z",
        "M631 876 V852 H649 V876 Z",
        "M594 836 H686 Q676 852 640 853 Q604 852 594 836 Z",
        "M635 836 V814 H645 V836 Z",
        "M614 812 H666 Q658 824 640 824 Q622 824 614 812 Z",
        "M637 812 V802 H643 V812 Z M633 802 Q640 793 647 802 Z",
      ].join(" "),
      pool: "M556 876 H724 V879.5 H556 Z",
      jets: "M640 793 V772 M640 774 Q629 777 621 812 M640 774 Q651 777 659 812 M614 813 Q604 818 597 836 M666 813 Q676 818 683 836 M594 837 Q578 846 571 876 M686 837 Q702 846 709 876",
    },
  };
}

/* ---------------- Sky, water and life ---------------- */

function buildScene() {
  const r = seeded(4096);

  const stars: Spark[] = Array.from({ length: 96 }, () => ({
    x: n(r() * W), y: n(r() * 520), r: n(0.6 + r() * 1.1), dur: n(3 + r() * 6), delay: n(-r() * 8),
  })).filter((s) => !(s.x < 840 && s.y > 90));
  const sparkles: Spark[] = [[1030, 64], [1460, 120], [560, 40], [1250, 300], [1540, 230], [880, 170], [320, 34]].map(([x, y]) => ({
    x: x as number, y: y as number, r: n(3.5 + r() * 3.5), dur: n(4 + r() * 4), delay: n(-r() * 6),
  }));
  const clouds: Cloud[] = ([
    [1250, 168, 270, 48, 50, 110],
    [1500, 300, 190, 32, -40, 95],
    [200, 66, 170, 26, 30, 120],
    [780, 96, 220, 34, -36, 130],
    [1000, 262, 120, 20, 24, 90],
  ] as const).map(([x, y, w, h, drift, dur]) => ({ x, y, puffs: puffs(r, w, h), drift, dur }));

  const shimmer: Dash[] = Array.from({ length: 110 }, () => {
    const y = 668 + r() * (LAKE_END - 676);
    const t = (y - SHORE) / (LAKE_END - SHORE);
    return { x: n(X0 + r() * (X1 - X0)), y: n(y), w: n((10 + r() * 60) * (0.45 + 0.9 * t)), dur: n(5 + r() * 7), delay: n(-r() * 10) };
  });
  const fireflies: Spark[] = Array.from({ length: 30 }, () => ({
    x: n(-300 + r() * 2200), y: n(770 + r() * 110), r: n(1.1 + r() * 1.4), dur: n(6 + r() * 7), delay: n(-r() * 12),
  }));

  return {
    far: range(FAR),
    farLit: litFaces(FAR),
    snow: snow(FAR, 446),
    farRims: rims(FAR),
    massif: range(MASSIF),
    massifLit: litFaces(MASSIF),
    massifSnow: snow(MASSIF, 420),
    massifCrags: crags(MASSIF),
    massifMeadow: meadow(360, 1200, 486, 22),
    massifPines: pines(r, 46, [430, 1140], (x) => Math.max(lineY(MASSIF, x), 486 + 22), [14, 120], [9, 16]),
    mid: range(MID),
    midLit: litFaces(MID),
    midPines: pines(r, 70, [X0 + 40, X1 - 40], (x) => lineY(MID, x), [8, 50], [8, 14]),
    shorePines: pines(r, 60, [X0 + 20, X1 - 20], () => 640, [0, 12], [10, 18]),
    hillPines: pines(r, 34, [1300, X1 - 20], (x) => hillY(x), [10, 46], [9, 15]),
    beach: (() => {
      let d = `M${X0} ${SHORE} V655`;
      for (let x = X0; x <= X1; x += 40) d += ` Q${x + 20} ${n(651 + 3 * Math.sin(x * 0.013))} ${x + 40} 655`;
      return `${d} V${SHORE} Z`;
    })(),
    midRims: rims(MID),
    bank: puffs(r, X1 - X0, 34).map((p) => ({ ...p, cx: n(p.cx + (X0 + X1) / 2) })),
    // Mist lies in separate banks along the foot of the far range
    mist: ([[-380, 240], [110, 260], [520, 300], [905, 220], [1245, 330], [1560, 210], [1920, 300]] as const).flatMap(([cx, w]) =>
      puffs(r, w, 15 + r() * 7).map((p) => ({ ...p, cx: n(p.cx + cx) })),
    ),
    trees: treeline(r, 650, 6, 14),
    treesFront: treeline(r, 656, 3, 7),
    palace: palace(),
    city: distantCity(r),
    waterfront: waterfront(r),
    town: town(r),
    monument: monument(),
    bridge: bridge(),
    promenade: promenade(),
    stars,
    sparkles,
    clouds,
    shimmer,
    fireflies,
  };
}

export const scene = buildScene();
