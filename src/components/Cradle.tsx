/*
 * The amplifier's cradle, drawn once per theme: a slender pearl spire behind
 * the orb, two crescent arms in brushed champagne gold (#D8B878) that hold it
 * from either side, and a low round pedestal with a pearl top and a slate band.
 * The day and night drawings share every line and differ only in light: day is
 * bright pearl warmed by the gold orb, night is moonlit pearl with violet rim
 * light. The two crossfade with the theme, so nothing in here animates.
 *
 * Coordinates are a 400 × 580 box. The orb (drawn in HTML on top) is centred at
 * (200, 322) with radius 140 and hovers just over the pedestal; the spire rises
 * from behind it, and its slit is cut through so the orb's halo shows in it.
 */

type Tone = "ou" | "pn";
type Pt = [number, number];
type Cubic = [Pt, Pt, Pt, Pt];

const q = (v: number) => Math.round(v * 10) / 10;

interface Palette {
  pearlHi: string; pearl: string; pearlLo: string; pearlEdge: string;
  slateHi: string; slate: string; slateLo: string;
  goldHi: string; gold: string; goldLo: string; goldDeep: string;
  /** Light thrown by the orb onto the faces that look at it */
  lit: string; litA: number;
  /** Energy rising through the spire's slit */
  slit: string;
  ao: number; spec: number;
}

const PAL: Record<Tone, Palette> = {
  pn: {
    pearlHi: "#ffffff", pearl: "#eef1f5", pearlLo: "#cdd4de", pearlEdge: "#a6b0bf",
    slateHi: "#a9b2c0", slate: "#7b8595", slateLo: "#495060",
    goldHi: "#f5e6c1", gold: "#d8b878", goldLo: "#b08e55", goldDeep: "#86683a",
    lit: "#ffe3a0", litA: 0.75, slit: "#f2b336",
    ao: 0.2, spec: 0.75,
  },
  ou: {
    pearlHi: "#d9dcf1", pearl: "#a9aecb", pearlLo: "#6d7396", pearlEdge: "#454a6e",
    slateHi: "#4f5776", slate: "#343a55", slateLo: "#1a1e31",
    goldHi: "#ecd49c", gold: "#c4a262", goldLo: "#8f7343", goldDeep: "#5c4826",
    lit: "#9d89ff", litA: 0.85, slit: "#b3a4ff",
    ao: 0.38, spec: 0.4,
  },
};

/* ---------- Geometry ---------- */

const at = ([p0, p1, p2, p3]: Cubic, t: number): Pt => {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
};
const tangent = ([p0, p1, p2, p3]: Cubic, t: number): Pt => {
  const u = 1 - t;
  const x = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const y = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};

/*
 * The left arm's centreline: up and out from the pedestal, then along a circle
 * 22 units clear of the orb (167° to 245°), ending over its shoulder. Two
 * cubics; the right arm is the mirror image.
 */
const ARM: Cubic[] = [
  [[134, 498], [109, 454.7], [53.4, 407.2], [42.2, 358.4]],
  [[42.2, 358.4], [24.9, 283.9], [62.2, 207.5], [131.5, 175.2]],
];
const ROOT_W = 24;
const TIP_W = 9;
const widthAt = (s: number) => ROOT_W - (ROOT_W - TIP_W) * Math.pow(s, 0.9);

/** Points along the arm, s from 0 (root) to 1 (tip), with the normal that faces the orb. */
function armSamples(steps = 64) {
  const out: { p: Pt; n: Pt; w: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    const seg = s < 0.5 ? 0 : 1;
    const t = seg === 0 ? s * 2 : s * 2 - 1;
    const curve = ARM[seg] as Cubic;
    const p = at(curve, t);
    const [dx, dy] = tangent(curve, t);
    out.push({ p, n: [-dy, dx], w: widthAt(s) });
  }
  return out;
}
const SAMPLES = armSamples();

/**
 * A strip along the arm: `off` moves it toward the orb (+) or away (-), and
 * `frac` sets its width, both as fractions of the arm's width where it is. The tip is rounded.
 */
function strip(off: number, frac: number, mirror = false): string {
  const a: string[] = [];
  const b: string[] = [];
  const X = (x: number) => q(mirror ? 400 - x : x);
  for (const { p, n, w } of SAMPLES) {
    const cx = p[0] + n[0] * w * off;
    const cy = p[1] + n[1] * w * off;
    const h = (w * frac) / 2;
    a.push(`${X(cx + n[0] * h)} ${q(cy + n[1] * h)}`);
    b.push(`${X(cx - n[0] * h)} ${q(cy - n[1] * h)}`);
  }
  const last = SAMPLES[SAMPLES.length - 1] as { w: number };
  const r = q((last.w * frac) / 2);
  const end = b[b.length - 1] as string;
  // The tip turns anticlockwise on screen for the left arm, clockwise for its mirror
  return `M${a.join(" L")} A${r} ${r} 0 0 ${mirror ? 1 : 0} ${end} L${b.reverse().join(" L")} Z`;
}

/** The arm's layers, built once for each side */
const LAYERS = (mirror: boolean) => ({
  body: strip(0, 1, mirror),
  shade: strip(0.24, 0.52, mirror),
  hi: strip(-0.24, 0.34, mirror),
  lit: strip(0.4, 0.2, mirror),
  spec: strip(-0.3, 0.07, mirror),
});
const LEFT = LAYERS(false);
const RIGHT = LAYERS(true);

/*
 * Spire: a tall, slender taper rising from behind the orb (its foot is hidden
 * there) to a small gold sphere. The slit runs from the orb up most of its height.
 */
const SLIT = "M198 74 A2 2 0 0 1 202 74 L202 200 A2 2 0 0 1 198 200 Z";
const SLIT_HAZE = "M195.5 70 A4.5 4.5 0 0 1 204.5 70 L204.5 200 A4.5 4.5 0 0 1 195.5 200 Z";
const SPIRE = "M163.1 440 L194.2 36 L205.8 36 L236.9 440 Z " + SLIT;
/* A gold collar under a small gold sphere, an echo of the orb */
const COLLAR = "M192.9 36.5 Q200 38.6 207.1 36.5 L207.4 41 Q200 43.1 192.6 41 Z";
const SPIRE_BAND = "M182.8 162 Q200 165.4 217.2 162 L217.5 167.5 Q200 170.9 182.5 167.5 Z";
const SPIRE_EDGE = "M166.4 393 L195.3 40";

/* Pedestal: top face centred at (200, 488), 148 × 24; a 32-unit band below */
const SIDE = "M52 488 A148 24 0 0 0 348 488 L348 520 A148 24 0 0 1 52 520 Z";
const INLAY = "M52 504 A148 24 0 0 0 348 504";
const UNDER = "M52.6 521 A148 24 0 0 0 347.4 521";

export function Cradle({ tone, className }: { tone: Tone; className?: string }) {
  const c = PAL[tone];
  const id = (k: string) => `cr-${tone}-${k}`;
  const url = (k: string) => `url(#${id(k)})`;
  const arm = (L: typeof LEFT) => (
    <>
      <path d={L.body} fill={url("arm")} stroke={c.goldDeep} strokeOpacity={tone === "pn" ? 0.55 : 0.35} strokeWidth="0.8" />
      <path d={L.shade} fill={c.goldLo} opacity="0.7" />
      <path d={L.hi} fill={c.goldHi} opacity="0.85" />
      <path d={L.lit} fill={c.lit} opacity={c.litA} />
      <path d={L.spec} fill="#ffffff" opacity={c.spec} />
    </>
  );
  return (
    <svg viewBox="0 0 400 580" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id("slate")} x1="52" x2="348" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.slateLo} />
          <stop offset="0.28" stopColor={c.slate} />
          <stop offset="0.46" stopColor={c.slateHi} />
          <stop offset="0.7" stopColor={c.slate} />
          <stop offset="1" stopColor={c.slateLo} />
        </linearGradient>
        <linearGradient id={id("band")} x1="0" x2="0" y1="488" y2="544" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id={id("top")} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse"
          gradientTransform="translate(176 480) scale(176 30)">
          <stop offset="0" stopColor={c.pearlHi} />
          <stop offset="0.55" stopColor={c.pearl} />
          <stop offset="1" stopColor={c.pearlLo} />
        </radialGradient>
        <radialGradient id={id("pool")} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse"
          gradientTransform="translate(200 484) scale(118 19)">
          <stop offset="0" stopColor={c.lit} stopOpacity={c.litA} />
          <stop offset="1" stopColor={c.lit} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("rim")} x1="52" x2="348" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.goldHi} />
          <stop offset="0.5" stopColor={c.gold} />
          <stop offset="1" stopColor={c.goldLo} />
        </linearGradient>
        <linearGradient id={id("spire")} x1="172" x2="228" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.pearlHi} />
          <stop offset="0.38" stopColor={c.pearl} />
          <stop offset="0.78" stopColor={c.pearlLo} />
          <stop offset="1" stopColor={c.pearlEdge} />
        </linearGradient>
        <linearGradient id={id("spireLit")} x1="0" x2="0" y1="186" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.lit} stopOpacity={c.litA * 0.8} />
          <stop offset="1" stopColor={c.lit} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("arm")} x1="30" x2="370" y1="180" y2="500" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.gold} />
          <stop offset="0.5" stopColor={c.goldLo} />
          <stop offset="1" stopColor={c.goldDeep} />
        </linearGradient>
        <linearGradient id={id("slit")} x1="0" x2="0" y1="188" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.slit} />
          <stop offset="0.55" stopColor={c.slit} stopOpacity="0.6" />
          <stop offset="1" stopColor={c.slit} stopOpacity="0" />
        </linearGradient>
        <filter id={id("soft")} x="-200%" y="-10%" width="500%" height="120%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <radialGradient id={id("ball")} cx="0.36" cy="0.32" r="0.75">
          <stop offset="0" stopColor={c.goldHi} />
          <stop offset="0.55" stopColor={c.gold} />
          <stop offset="1" stopColor={c.goldDeep} />
        </radialGradient>
        <radialGradient id={id("ao")}>
          <stop offset="0" stopColor="#000000" stopOpacity={c.ao} />
          <stop offset="1" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Pedestal: slate band with a gold inlay, then the pearl top with its gold rim */}
      <path d={SIDE} fill={url("slate")} />
      <path d={SIDE} fill={url("band")} />
      <path d={INLAY} fill="none" stroke={url("rim")} strokeWidth="1.6" />
      <path d={UNDER} fill="none" stroke={c.slateLo} strokeWidth="1.4" opacity="0.8" />
      <ellipse cx="200" cy="488" rx="148" ry="24" fill={url("top")} />
      <ellipse cx="200" cy="484" rx="118" ry="19" fill={url("pool")} />
      <ellipse cx="200" cy="488" rx="143.5" ry="22.4" fill="none" stroke="#ffffff" strokeOpacity={c.spec * 0.7} strokeWidth="1" />
      <ellipse cx="200" cy="488" rx="148" ry="24" fill="none" stroke={url("rim")} strokeWidth="3.4" />

      {/* Contact shadows where the arms meet the top */}
      <ellipse cx="134" cy="500" rx="21" ry="6" fill={url("ao")} />
      <ellipse cx="266" cy="500" rx="21" ry="6" fill={url("ao")} />

      {/* Spire, with the slit cut through, a gold band just above the orb and a gold finial */}
      <path d={SPIRE} fill={url("spire")} fillRule="evenodd" />
      <path d={SPIRE} fill={url("spireLit")} fillRule="evenodd" />
      <path d={SPIRE_EDGE} stroke="#ffffff" strokeOpacity={c.spec * 0.9} strokeWidth="1.1" />
      <path d={SLIT_HAZE} fill={url("slit")} opacity="0.55" filter={url("soft")} />
      <path d={SLIT} fill={url("slit")} />
      <path d={SPIRE_BAND} fill={url("rim")} />
      <path d={COLLAR} fill={url("rim")} />
      <circle cx="200" cy="26" r="10" fill={url("ball")} />
      <circle cx="196.6" cy="22.4" r="2.6" fill="#ffffff" opacity={c.spec * 0.8} />

      {/* Arms, each seated in a small gold collar */}
      <ellipse cx="134" cy="498.5" rx="16" ry="4.6" fill={c.goldLo} />
      <ellipse cx="266" cy="498.5" rx="16" ry="4.6" fill={c.goldLo} />
      {arm(LEFT)}
      {arm(RIGHT)}
    </svg>
  );
}
