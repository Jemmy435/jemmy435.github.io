import type { ResolvedPair } from "@/types/content";
import s from "./Amplifier.module.css";

/*
 * The energy orb inside the amplifier: a sphere holding a four-armed vortex.
 * Pneuma is a luminous champagne-gold spiral (#F5D076 to #FFF3C4) round a
 * cream-white core; Ousia a twilight-violet and periwinkle vortex (#6D4AFF)
 * round a dark core. Both are drawn on the same arms and turn together inside
 * one wrapper, so a theme switch reads as a single orb changing colour.
 *
 * The arms have exact fourfold symmetry. The switch gives them a quarter turn
 * that ends looking exactly where it started, so nothing jumps when it is done.
 *
 * Layers per theme: the body and arms turn (.spin); the core, rim light and
 * highlight stay still on top, because the light source does not move.
 * Commissioned pictures (public/art/vortex-ousia, vortex-pneuma) replace a drawing.
 */

const q = (v: number) => Math.round(v * 10) / 10;

interface ArmSpec { a0: number; turns: number; r0: number; r1: number; w: number }

/** Where a spiral arm is at t (0 at the core, 1 at the tip). It trails anticlockwise, so it turns clockwise. */
function along({ a0, turns, r0, r1 }: ArmSpec, t: number) {
  const r = r0 + (r1 - r0) * t;
  const th = (a0 * Math.PI) / 180 - turns * 2 * Math.PI * t;
  return { r, th, x: q(r * Math.cos(th)), y: q(r * Math.sin(th)) };
}

/** A spiral ribbon, pointed at both ends and widest about a third of the way out. */
function ribbon(spec: ArmSpec): string {
  const N = 40;
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const { r, th } = along(spec, t);
    const half = (spec.w / 2) * Math.pow(Math.sin(Math.PI * t), 0.7) * (1 - 0.45 * t);
    outer.push(`${q((r + half) * Math.cos(th))} ${q((r + half) * Math.sin(th))}`);
    inner.push(`${q((r - half) * Math.cos(th))} ${q((r - half) * Math.sin(th))}`);
  }
  return `M${outer.join(" L")} L${inner.reverse().join(" L")} Z`;
}

const QUARTERS = [0, 90, 180, 270];
const EIGHTHS = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];

/** Every feature is repeated on all four quarters, so a 90° turn looks identical. */
function swirl(core: number) {
  const set = (specs: ArmSpec[]) => specs.map(ribbon).join(" ");
  const main = QUARTERS.map((a0) => ({ a0, turns: 0.56, r0: core, r1: 112, w: 26 }));
  return {
    haze: set(main.map((m) => ({ ...m, w: 52, r1: 118 }))),
    main: set(main),
    second: set(QUARTERS.map((a) => ({ a0: a + 45, turns: 0.5, r0: core + 8, r1: 104, w: 10 }))),
    streaks: set(EIGHTHS.map((a0) => ({ a0, turns: 0.44, r0: core + 14, r1: 108, w: 2.4 }))),
    specks: main.flatMap((m) =>
      [0.36, 0.58, 0.78].map((t, i) => {
        const p = along(m, t);
        const lift = i % 2 ? 10 : -9;
        return { x: q(p.x + lift * Math.cos(p.th)), y: q(p.y + lift * Math.sin(p.th)), r: q(0.8 + (i % 2) * 0.5) };
      }),
    ),
  };
}

const OU = swirl(30);
const PN = swirl(14);

type Tone = "ou" | "pn";

interface Paint {
  body: [number, string, number?][];
  arm: [number, string, number?][];
  haze: number;
  streak: string;
  speck: string;
}

const PAINT: Record<Tone, Paint> = {
  pn: {
    body: [[0, "#fffaf0"], [0.2, "#feefc4"], [0.48, "#f6d27a"], [0.76, "#eab651"], [1, "#d99a35"]],
    arm: [[0.08, "#ffffff"], [0.3, "#fffaea"], [0.55, "#fff3c4"], [0.8, "#f8dc8c"], [1, "#f5d076", 0.5]],
    haze: 0.5,
    streak: "#fffdf3",
    speck: "#ffffff",
  },
  ou: {
    body: [[0, "#04021a"], [0.3, "#0a0730"], [0.6, "#150f52"], [0.85, "#22177e"], [1, "#2f1fa6"]],
    arm: [[0.26, "#e6e8ff"], [0.34, "#b4b9ff"], [0.48, "#8d7cff"], [0.66, "#6d4aff"], [0.86, "#5a38f0"], [1, "#4a2bd8", 0.5]],
    haze: 0.36,
    streak: "#c7caff",
    speck: "#e9eaff",
  },
};

const stops = (list: [number, string, number?][]) =>
  list.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />);

/** The turning part: the sphere's body and its spiral arms, clipped to the sphere. */
function Arms({ tone }: { tone: Tone }) {
  const v = tone === "ou" ? OU : PN;
  const p = PAINT[tone];
  const id = (k: string) => `orb-${tone}-${k}`;
  return (
    <svg viewBox="-100 -100 200 200" className={s.art} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id("body")} cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse">{stops(p.body)}</radialGradient>
        <radialGradient id={id("arm")} cx="0" cy="0" r="104" gradientUnits="userSpaceOnUse">{stops(p.arm)}</radialGradient>
        <clipPath id={id("clip")}><circle r="99.2" /></clipPath>
        {/* A soft glow under the arms; drawn once, then only turned */}
        <filter id={id("glow")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <circle r="100" fill={`url(#${id("body")})`} />
      <g clipPath={`url(#${id("clip")})`}>
        <path d={v.haze} fill={`url(#${id("arm")})`} opacity={p.haze} filter={`url(#${id("glow")})`} />
        <path d={v.main} fill={`url(#${id("arm")})`} />
        <path d={v.second} fill={`url(#${id("arm")})`} opacity="0.85" />
        <path d={v.streaks} fill={p.streak} opacity="0.45" />
        {v.specks.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={p.speck} opacity="0.75" />)}
      </g>
    </svg>
  );
}

/** The still part: core, volume shading, rim light, a soft highlight and a glow just outside the sphere. */
function Glass({ tone }: { tone: Tone }) {
  const id = (k: string) => `orb-${tone}-${k}`;
  const ou = tone === "ou";
  return (
    <svg viewBox="-100 -100 200 200" className={s.art} aria-hidden="true" focusable="false">
      <defs>
        {/* Darker toward the lower right, away from the light */}
        <radialGradient id={id("shade")} cx="0.36" cy="0.32" r="0.78">
          <stop offset="0.55" stopColor={ou ? "#03020f" : "#a8661b"} stopOpacity="0" />
          <stop offset="1" stopColor={ou ? "#03020f" : "#a8661b"} stopOpacity={ou ? 0.42 : 0.26} />
        </radialGradient>
        <radialGradient id={id("rim")} cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse">
          <stop offset="0.8" stopColor={ou ? "#a3a9ff" : "#fff6da"} stopOpacity="0" />
          <stop offset="0.95" stopColor={ou ? "#a3a9ff" : "#fff6da"} stopOpacity={ou ? 0.5 : 0.62} />
          <stop offset="1" stopColor={ou ? "#c9ccff" : "#fffbe9"} stopOpacity={ou ? 0.7 : 0.8} />
        </radialGradient>
        <radialGradient id={id("spec")}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={ou ? 0.32 : 0.75} />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("outer")} cx="0" cy="0" r="122" gradientUnits="userSpaceOnUse">
          <stop offset="0.8" stopColor={ou ? "#7d63ff" : "#ffe6a0"} stopOpacity={ou ? 0.55 : 0.7} />
          <stop offset="1" stopColor={ou ? "#7d63ff" : "#ffe6a0"} stopOpacity="0" />
        </radialGradient>
        {ou ? (
          <radialGradient id={id("core")} cx="0" cy="0" r="46" gradientUnits="userSpaceOnUse">
            <stop offset="0.5" stopColor="#8f7bff" stopOpacity="0.85" />
            <stop offset="0.72" stopColor="#5b3df0" stopOpacity="0.4" />
            <stop offset="1" stopColor="#3b24b8" stopOpacity="0" />
          </radialGradient>
        ) : (
          <radialGradient id={id("core")} cx="0" cy="0" r="46" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.42" stopColor="#fffbeb" stopOpacity="0.95" />
            <stop offset="0.75" stopColor="#fff3c4" stopOpacity="0.45" />
            <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>
      {/* Light spilling just past the edge, over the cradle's arms */}
      <path d="M0 -122 A122 122 0 1 1 0 122 A122 122 0 1 1 0 -122 Z M0 -99 A99 99 0 1 0 0 99 A99 99 0 1 0 0 -99 Z" fill={`url(#${id("outer")})`} fillRule="evenodd" />
      <circle r="100" fill={`url(#${id("shade")})`} />
      <circle r="46" fill={`url(#${id("core")})`} />
      {ou && (
        <>
          <circle r="27" fill="#04020e" />
          <circle r="27" fill="none" stroke="#c9ccff" strokeOpacity="0.9" strokeWidth="1.3" />
        </>
      )}
      <circle r="100" fill={`url(#${id("rim")})`} />
      <ellipse cx="-38" cy="-50" rx="40" ry="23" transform="rotate(-34 -38 -50)" fill={`url(#${id("spec")})`} />
      <circle r="99.4" fill="none" stroke={ou ? "#a7adff" : "#c9922f"} strokeOpacity={ou ? 0.55 : 0.5} strokeWidth="1.1" />
    </svg>
  );
}

/** A commissioned picture in place of the drawing. */
function Picture({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- static export
  return <img src={src} alt="" className={s.art} decoding="async" />;
}

/**
 * The orb's layers for both themes. The turning layers share one wrapper so
 * they stay aligned; each theme's layers fade in and out with the theme.
 */
export function OrbLayers({ art }: { art: ResolvedPair }) {
  return (
    <>
      <span className={s.boost}>
        <span className={s.spin}>
          <span className={art.ousia ? `${s.layer} ${s.ou}` : `${s.layer} ${s.ou} ${s.base}`}>
            {art.ousia ? <Picture src={art.ousia} /> : <Arms tone="ou" />}
          </span>
          <span className={`${s.layer} ${s.pn}`}>{art.pneuma ? <Picture src={art.pneuma} /> : <Arms tone="pn" />}</span>
        </span>
      </span>
      {!art.ousia && <span className={`${s.layer} ${s.ou}`}><Glass tone="ou" /></span>}
      {!art.pneuma && <span className={`${s.layer} ${s.pn}`}><Glass tone="pn" /></span>}
    </>
  );
}
