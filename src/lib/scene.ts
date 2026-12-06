/**
 * Geometry for the hero scene: a lake city at the foot of the mountains,
 * drawn as flat layered shapes. An original composition: a glass-vaulted
 * palace across the water, a hillside town with a clock tower and a radio
 * mast, an observatory on a headland, a viaduct with a pod line, a waterworks
 * tower, and a lakeside promenade with lamps, a tiered fountain and people.
 *
 * Coordinates live in a 1600 × 900 box. The scene shows y 300–900; the sky
 * above it is the hero's own. Mountains, shore, lake and promenade carry on
 * from x -600 to 2200 for screens wider than the box. The far shore meets the lake at y 660, the lake
 * runs to 816, then the promenade. Built once from a fixed seed so the server
 * and the browser draw the same picture.
 */

export const W = 1600;
export const H = 900;
export const TOP = 300;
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

/* ---------------- The palace ---------------- */

/** Arched window: square below, round above. */
const arched = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y + h} V${n(y + w / 2)} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${n(y + w / 2)} V${y + h} Z`;

function palace() {
  const c = PALACE_X;
  const top = 612;

  // Glass lunettes at the ends of the two wing halls, with fan glazing
  const lunette = (cx: number) => {
    const rx = 54;
    const ry = 30;
    const body = `M${cx - rx} ${top} A${rx} ${ry} 0 0 1 ${cx + rx} ${top} Z`;
    const ir = 5;
    let ribs = `M${cx - rx + ir} ${top} A${rx - ir} ${ry - ir} 0 0 1 ${cx + rx - ir} ${top}`;
    ribs += ` M${cx - 12} ${top} A12 12 0 0 1 ${cx + 12} ${top}`;
    for (let i = 1; i < 8; i++) {
      const a = Math.PI - (i * Math.PI) / 8;
      const x0 = cx + 12 * Math.cos(a);
      const y0 = top - 12 * Math.sin(a);
      const x1 = cx + (rx - ir) * Math.cos(a);
      const y1 = top - (ry - ir) * Math.sin(a);
      ribs += ` M${n(x0)} ${n(y0)} L${n(x1)} ${n(y1)}`;
    }
    return { body, ribs };
  };
  const left = lunette(c - 102);
  const right = lunette(c + 102);

  const walls = [
    `M${c - 186} ${SHORE} V648 H${c + 186} V${SHORE} Z`, // terrace
    `M${c - 156} 648 V${top} H${c + 156} V648 Z`, // arcade
    `M${c - 180} 648 V596 H${c - 156} V648 Z M${c + 156} 648 V596 H${c + 180} V648 Z`, // end pavilions
    `M${c - 48} 648 V570 H${c + 48} V648 Z`, // central pavilion
    `M${c - 54} 570 V564 H${c + 54} V570 Z`, // cornice
    `M${c - 44} 564 V552 H${c + 44} V564 Z`, // attic
    `M${c - 32} 552 V538 H${c + 32} V552 Z`, // drum
    `M${c - 6} 486 V474 H${c + 6} V486 Z`, // lantern
  ].join(" ");
  const caps = `M${c - 183} 596 L${c - 168} 580 L${c - 153} 596 Z M${c + 153} 596 L${c + 168} 580 L${c + 183} 596 Z M${c - 8} 474 Q${c} 466 ${c + 8} 474 Z`;
  const shade = `M${c - 186} 652 H${c + 186} V${SHORE} H${c - 186} Z M${c - 156} 642 H${c + 156} V648 H${c - 156} Z`;

  const dome = `M${c - 36} 538 C${c - 36} 500 ${c - 14} 488 ${c} 486 C${c + 14} 488 ${c + 36} 500 ${c + 36} 538 Z`;
  let domeRibs = "";
  for (const k of [-26, -14, 0, 14, 26]) {
    domeRibs += ` M${c} 487 Q${n(c + k * 0.75)} 496 ${c + k} 538`;
  }
  domeRibs += ` M${c - 33} 516 Q${c} 506 ${c + 33} 516`;

  const windows: string[] = [];
  for (let x = c - 148; x <= c + 140; x += 22) {
    if (Math.abs(x + 5 - c) < 58) continue;
    windows.push(arched(x, 622, 10, 20));
  }
  windows.push(arched(c - 40, 600, 12, 38), arched(c + 28, 600, 12, 38));
  windows.push(`M${c - 172} 616 h8 v16 h-8 Z M${c + 164} 616 h8 v16 h-8 Z`);
  const door = arched(c - 18, 594, 36, 54);
  const oculi = [-24, -12, 0, 12, 24].map((k) => ({ x: c + k, y: 545 }));
  const trims = [
    `M${c - 156} ${top} H${c + 156}`,
    `M${c - 54} 570 H${c + 54} M${c - 44} 552 H${c + 44} M${c - 32} 538 H${c + 32}`,
    `M${c - 186} 648 H${c + 186}`,
    `M${c - 168} 580 V566 M${c + 168} 580 V566`,
  ].join(" ");
  const pennants = `M${c - 168} 566 l10 3 l-10 3 Z M${c + 168} 566 l10 3 l-10 3 Z`;

  return { walls, caps, shade, left, right, dome, domeRibs: domeRibs.trim(), windows: windows.join(" "), door, oculi, trims, pennants, star: { x: c, y: 458 } };
}

/* ---------------- Waterfront: row houses and the waterworks tower ---------------- */

function gable(x: number, base: number, w: number, h: number) {
  const top = base - h;
  return {
    wall: `M${x} ${base} V${top} H${x + w} V${base} Z`,
    roof: `M${x - 2} ${top} L${n(x + w / 2)} ${n(top - w * 0.55)} L${x + w + 2} ${top} Z`,
  };
}

function waterfront() {
  const houses = [gable(1202, SHORE, 22, 30), gable(1226, SHORE, 20, 36), gable(1282, SHORE, 22, 26)];
  const windows = "M1208 640 h4 v6 h-4 Z M1216 640 h4 v6 h-4 Z M1231 634 h4 v6 h-4 Z M1238 646 h4 v6 h-4 Z M1288 644 h4 v6 h-4 Z M1296 644 h4 v6 h-4 Z";
  const tower = {
    body: `M1252 ${SHORE} V594 Q1264 584 1276 594 V${SHORE} Z`,
    bands: "M1252 608 H1276 M1252 624 H1276 M1252 640 H1276 M1258 594 V658 M1270 594 V658",
    core: "M1264 656 V598",
    mast: "M1264 586 V568",
    tip: { x: 1264, y: 566 },
  };
  return { walls: houses.map((h) => h.wall).join(" "), roofs: houses.map((h) => h.roof).join(" "), windows, tower };
}

/* ---------------- Hillside town, clock tower and radio mast ---------------- */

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
  const spots: Array<[number, number, number]> = [
    [1306, 28, 26], [1336, 26, 38], [1364, 30, 32], [1398, 24, 26], [1458, 30, 40], [1490, 26, 30],
    [1518, 28, 46], [1580, 30, 38], [1612, 32, 34],
    // Further along, for very wide screens
    [1668, 30, 34], [1702, 26, 42], [1734, 32, 30], [1800, 28, 38], [1834, 30, 46], [1900, 34, 32],
    [1940, 26, 40], [2010, 30, 36], [2050, 28, 30], [2120, 32, 38],
  ];
  let walls = "";
  let roofs = "";
  let windows = "";
  let lit = "";
  const flicker: Flicker[] = [];
  for (const [x, w, h] of spots) {
    const base = n(hillY(x + w / 2) + 8);
    const g = gable(x, base, w, h);
    walls += ` ${g.wall}`;
    roofs += ` ${g.roof}`;
    for (let wy = base - h + 6; wy < base - 12; wy += 10) {
      for (let wx = x + 5; wx < x + w - 6; wx += 8) {
        const win = `M${n(wx)} ${n(wy)} h4 v6 h-4 Z`;
        windows += ` ${win}`;
        const roll = rand();
        if (roll < 0.14) flicker.push({ x: n(wx), y: n(wy), w: 4, h: 6, dur: n(12 + rand() * 16), delay: n(-rand() * 20) });
        else if (roll < 0.62) lit += ` ${win}`;
      }
    }
  }

  // Clock tower
  const tb = n(hillY(1440) + 6);
  walls += ` M1430 ${tb} V524 H1450 V${tb} Z M1432 524 V508 H1448 V524 Z`;
  roofs += " M1428 508 L1440 482 L1452 508 Z";
  const belfry = "M1436 522 V514 A4 4 0 0 1 1444 514 V522 Z";
  const clock = { cx: 1440, cy: 540, r: 6.5 };

  // Radio mast: a tapered lattice with a beacon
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
    hill,
    walls: walls.trim(),
    roofs: roofs.trim(),
    windows: windows.trim(),
    lit: lit.trim(),
    flicker,
    belfry,
    clock,
    mast,
    tip: { x: mx, y: top - 21 },
  };
}

/* ---------------- Observatory on the headland ---------------- */

function observatory() {
  return {
    rock: `M8 ${SHORE} L30 646 L52 636 L70 616 L84 604 H134 L150 614 L172 628 L200 640 L232 652 L250 ${SHORE} Z`,
    rockLit: "M30 646 L52 636 L70 616 L84 604 H100 L86 622 L64 640 L44 652 Z",
    body: "M88 604 V580 H130 V604 Z",
    dome: "M84 580 A25 25 0 0 1 134 580 Z",
    slit: "M106 557 H112 V580 H106 Z",
    scope: "M109 571 L137 547",
    mast: "M109 556 V546",
    windows: "M94 588 h6 v9 h-6 Z M118 588 h6 v9 h-6 Z",
    beacon: { x: 109, y: 544 },
  };
}

/* ---------------- Viaduct with the pod line ---------------- */

function viaduct() {
  const x0 = 244;
  const x1 = 826;
  const deck = 622;
  const under = 630;
  const spring = 642;
  const R = 12;
  const pier = 14;
  const openings: Array<[number, number]> = [];
  for (let x = x0 + pier; x + 2 * R <= x1 - pier; x += pier + 2 * R) openings.push([x, x + 2 * R]);
  let body = `M${x0} ${SHORE} V${deck} H${x1} V${SHORE}`;
  for (const [l, r] of [...openings].reverse()) body += ` H${r} V${spring} A${R} ${R} 0 0 0 ${l} ${spring} V${SHORE}`;
  body += ` H${x0} Z`;
  return { body, fascia: `M${x0} ${deck} H${x1} V${under} H${x0} Z`, channel: `M${x0} ${under - 3} H${x1}`, x0, x1, deck };
}

/* ---------------- Promenade ---------------- */

function flame(x: number, base: number, half: number, h: number) {
  return `M${x} ${base} C${n(x - half * 1.3)} ${n(base - h * 0.3)} ${n(x - half)} ${n(base - h * 0.75)} ${x} ${base - h} C${n(x + half)} ${n(base - h * 0.75)} ${n(x + half * 1.3)} ${n(base - h * 0.3)} ${x} ${base} Z`;
}

function promenade() {
  let balusters = "";
  for (let x = X0 + 4; x < X1; x += 12) balusters += ` M${x} 823 h5 v15 h-5 Z`;
  const bush = (x: number, r: number, b = 852) => `M${x - r} ${b} A${r} ${n(r * 0.8)} 0 0 1 ${x + r} ${b} Z`;
  return {
    coping: `M${X0} 816 H${X1} V823 H${X0} Z`,
    baseRail: `M${X0} 838 H${X1} V${FLOOR} H${X0} Z`,
    balusters: balusters.trim(),
    floor: `M${X0} ${H} V${FLOOR} H${X1} V${H} Z`,
    joints: `M${X0} 864 H${X1} M${X0} 884 H${X1}`,
    lamps: [-410, -130, 170, 452, 830, 1200, 1432, 1730, 2010],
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
    cypresses: [flame(30, H, 15, 300), flame(94, H, 12, 236), flame(1516, H, 13, 276), flame(1578, H, 16, 326)].join(" "),
    bushes: [
      bush(-280, 15), bush(-256, 11), bush(214, 14), bush(240, 18), bush(268, 12), bush(398, 15), bush(420, 11), bush(904, 16),
      bush(930, 12), bush(1086, 13), bush(1112, 17), bush(1290, 15), bush(1316, 11), bush(1840, 16), bush(1866, 12),
    ].join(" "),
    bushesFront: [bush(254, 10, 856), bush(1102, 10, 856), bush(1304, 9, 856)].join(" "),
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
    mid: range(MID),
    midLit: litFaces(MID),
    midRims: rims(MID),
    bank: puffs(r, X1 - X0, 34).map((p) => ({ ...p, cx: n(p.cx + (X0 + X1) / 2) })),
    // Mist lies in separate banks along the foot of the far range
    mist: ([[-380, 240], [110, 260], [520, 300], [905, 220], [1245, 330], [1560, 210], [1920, 300]] as const).flatMap(([cx, w]) =>
      puffs(r, w, 15 + r() * 7).map((p) => ({ ...p, cx: n(p.cx + cx) })),
    ),
    trees: treeline(r, 650, 6, 14),
    treesFront: treeline(r, 656, 3, 7),
    palace: palace(),
    waterfront: waterfront(),
    town: town(r),
    observatory: observatory(),
    viaduct: viaduct(),
    promenade: promenade(),
    stars,
    sparkles,
    clouds,
    shimmer,
    fireflies,
  };
}

export const scene = buildScene();
