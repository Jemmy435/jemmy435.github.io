"use client";

import type { CSSProperties } from "react";
import { setTheme, useTheme } from "@/lib/theme";

/*
 * Theme toggle: two planets in a diagonal Pisces balance.
 * Light (Pneuma) sits top-left and leads in the light theme. In the dark theme
 * the pair turns 180° about its shared centre so the indigo planet (Ousia)
 * leads; each planet counter-rotates to stay upright.
 * The leading planet wears a slow vortex: gold light and sparkles for Pneuma,
 * violet light and crystal shards for Ousia.
 * Visual state comes from html[data-theme] through Tailwind's dark: variant,
 * so it is right before hydration and never flashes.
 */

const SWAP = "duration-[1100ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none";
/** Every layer shares one box and one viewBox (-100…100); the planet (r 38) exactly fills the orb's box. */
const LAYER = "pointer-events-none absolute left-[-82%] top-[-82%] size-[264%] overflow-visible";
const VIEW = "-100 -100 200 200";

type Tone = "gold" | "violet";
/** 1 turns clockwise, -1 anticlockwise. */
type Spin = 1 | -1;
interface ArmSpec { a0: number; turns: number; r0: number; r1: number; w: number }

const q = (v: number) => Math.round(v * 10) / 10;
const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Where a spiral arm is at t (0 at the planet, 1 at the tip), and which way it is heading. */
function along(spin: Spin, { a0, turns, r0, r1 }: ArmSpec, t: number) {
  const r = r0 + (r1 - r0) * t;
  const th = (a0 * Math.PI) / 180 - spin * turns * 2 * Math.PI * t;
  const dth = -spin * turns * 2 * Math.PI;
  const tx = (r1 - r0) * Math.cos(th) - r * dth * Math.sin(th);
  const ty = (r1 - r0) * Math.sin(th) + r * dth * Math.cos(th);
  return { x: q(r * Math.cos(th)), y: q(r * Math.sin(th)), deg: q((Math.atan2(ty, tx) * 180) / Math.PI), th };
}

/** A spiral ribbon, pointed at both ends and widest a third of the way out. Tips trail behind the spin. */
function arm(spin: Spin, spec: ArmSpec): string {
  const N = 32;
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const { th } = along(spin, spec, t);
    const r = spec.r0 + (spec.r1 - spec.r0) * t;
    const half = (spec.w / 2) * Math.pow(Math.sin(Math.PI * t), 0.7) * (1 - 0.45 * t);
    outer.push(`${q((r + half) * Math.cos(th))} ${q((r + half) * Math.sin(th))}`);
    inner.push(`${q((r - half) * Math.cos(th))} ${q((r - half) * Math.sin(th))}`);
  }
  return `M${outer.join(" L")} L${inner.reverse().join(" L")} Z`;
}

const MAIN = [0, 120, 240].map((a0) => ({ a0, turns: 0.42, r0: 40, r1: 70, w: 12.5 }));

function vortex(spin: Spin) {
  const set = (specs: ArmSpec[]) => specs.map((sp) => arm(spin, sp)).join(" ");
  return {
    glow: set(MAIN.map((m) => ({ ...m, r0: 38, r1: 74, w: 26 }))),
    main: set(MAIN),
    second: set([60, 180, 300].map((a0) => ({ a0, turns: 0.34, r0: 43, r1: 65, w: 5 }))),
    streaks: set([28, 96, 152, 214, 276, 338].map((a0) => ({ a0, turns: 0.3, r0: 46, r1: 80, w: 1.4 }))),
    front: set([196, 16].map((a0) => ({ a0, turns: 0.16, r0: 30, r1: 50, w: 3.4 }))),
    // Specks carried along the main arms
    specks: MAIN.flatMap((m, k) =>
      [0.24, 0.44, 0.62, 0.8, 0.95].map((t, i) => {
        const p = along(spin, m, t);
        const lift = i % 2 ? 3.2 : -2.4;
        return { x: q(p.x + lift * Math.cos(p.th)), y: q(p.y + lift * Math.sin(p.th)), deg: p.deg, s: q(1 + ((i + k) % 3) * 0.55) };
      }),
    ),
  };
}
const GOLD = vortex(1);
const VIOLET = vortex(-1);

/** Loose crystal shards on a slow outer orbit (Ousia): angle in degrees, radius, length. */
const OUTER_SHARDS = [
  [14, 79, 5.2], [62, 85, 3.6], [118, 76, 5.8], [171, 83, 4.2], [214, 78, 4.8], [263, 86, 3.4], [318, 81, 5.4],
].map(([a, r, l]) => {
  const th = ((a as number) * Math.PI) / 180;
  return { x: q((r as number) * Math.cos(th)), y: q((r as number) * Math.sin(th)), deg: (a as number) + 90, l: l as number };
});

/** Sparkles (Pneuma) and glints (Ousia): angle in degrees, radius and size in view units, delay in s. */
const SPARKS: Record<Tone, number[][]> = {
  gold: [[-40, 58, 7, 0], [34, 78, 5, 1.1], [108, 64, 6.5, 2], [164, 82, 4.5, 0.6], [222, 60, 6.5, 1.6], [298, 80, 5, 2.6]],
  violet: [[8, 66, 4.5, 0.4], [136, 80, 4, 1.5], [248, 72, 5, 2.2]],
};

const STAR = "M0 -1 L0.17 -0.17 L1 0 L0.17 0.17 L0 1 L-0.17 0.17 L-1 0 L-0.17 -0.17 Z";

/** A shard: a long diamond lying along +x, with a lit upper facet. */
function Shard({ x, y, deg, l }: { x: number; y: number; deg: number; l: number }) {
  const w = q(l * 0.36);
  return (
    <g transform={`translate(${x} ${y}) rotate(${deg})`}>
      <path d={`M${-l} 0 L0 ${-w} L${q(l * 0.6)} 0 L0 ${w} Z`} fill="#241f66" stroke="#a78bfa" strokeOpacity="0.8" strokeWidth="0.5" />
      <path d={`M${-l} 0 L0 ${-w} L${q(l * 0.6)} 0 Z`} fill="#8b7cf6" fillOpacity="0.75" />
    </g>
  );
}

/** Shown only while this tone leads; fades and unfurls as the theme flips. */
const leading = (tone: Tone) =>
  tone === "gold"
    ? "visible opacity-100 scale-100 dark:invisible dark:opacity-0 dark:scale-75"
    : "invisible opacity-0 scale-75 dark:visible dark:opacity-100 dark:scale-100";
const FADE = "transition-[opacity,visibility,scale] duration-700 ease-out motion-reduce:transition-none";

/** The spinning vortex: arms behind the planet, or the thin wisps that cross in front of it. */
function Vortex({ tone, part }: { tone: Tone; part: "back" | "front" }) {
  const v = tone === "gold" ? GOLD : VIOLET;
  const id = tone === "gold" ? "vxL" : "vxD";
  const spin = tone === "gold" ? "motion-safe:animate-[vortex-cw_22s_linear_infinite]" : "motion-safe:animate-[vortex-ccw_28s_linear_infinite]";
  const stops =
    tone === "gold"
      ? [["0.44", "#ffffff", 1], ["0.6", "#fff3c4", 0.95], ["0.8", "#f6d77f", 0.7], ["1", "#e9b949", 0]]
      : [["0.44", "#eeeaff", 1], ["0.6", "#b9adff", 0.95], ["0.8", "#7c6cf2", 0.7], ["1", "#4f46e5", 0]];
  return (
    <span className={`${LAYER} ${FADE} ${leading(tone)}`}>
      <span className={`absolute inset-0 ${spin}`}>
        <svg viewBox={VIEW} className="absolute inset-0 size-full overflow-visible" aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id={`${id}-${part}`} cx="0" cy="0" r="80" gradientUnits="userSpaceOnUse">
              {stops.map(([o, c, a]) => <stop key={o} offset={o} stopColor={c as string} stopOpacity={a} />)}
            </radialGradient>
          </defs>
          {part === "back" ? (
            <>
              <path d={v.glow} fill={`url(#${id}-${part})`} opacity="0.2" />
              <path d={v.main} fill={`url(#${id}-${part})`} />
              <path d={v.second} fill={`url(#${id}-${part})`} opacity="0.75" />
              <path d={v.streaks} fill={`url(#${id}-${part})`} />
              {tone === "gold"
                ? v.specks.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.s * 0.75} fill="#fffbe8" />)
                : v.specks.filter((_, i) => i % 2 === 0).map((p, i) => <Shard key={i} x={p.x} y={p.y} deg={p.deg} l={2.6 + p.s * 1.4} />)}
            </>
          ) : (
            <path d={v.front} fill={tone === "gold" ? "#fffdf2" : "#e4ddff"} opacity="0.55" />
          )}
        </svg>
      </span>
    </span>
  );
}

/** Sparkles that twinkle (Pneuma) or shards and glints on a slow outer orbit (Ousia), turning against the vortex. */
function Field({ tone }: { tone: Tone }) {
  const turn = tone === "gold" ? "motion-safe:animate-[vortex-ccw_80s_linear_infinite]" : "motion-safe:animate-[vortex-cw_90s_linear_infinite]";
  const glow = tone === "gold" ? "[filter:drop-shadow(0_0_3px_rgb(255_236_170))]" : "[filter:drop-shadow(0_0_3px_rgb(103_232_249))]";
  return (
    <span className={`${LAYER} ${FADE} ${leading(tone)}`}>
      <span className={`absolute inset-0 ${turn}`}>
        {tone === "violet" && (
          <svg viewBox={VIEW} className="absolute inset-0 size-full overflow-visible" aria-hidden="true" focusable="false">
            {OUTER_SHARDS.map((s, i) => <Shard key={i} {...s} />)}
          </svg>
        )}
        {SPARKS[tone].map(([a, r, size, delay]) => {
          const th = ((a as number) * Math.PI) / 180;
          return (
            <span
              key={a}
              className="absolute -translate-x-1/2 -translate-y-1/2 motion-safe:animate-[sparkle_3.2s_ease-in-out_infinite]"
              style={vars({
                left: `${q(50 + ((r as number) / 2) * Math.cos(th))}%`,
                top: `${q(50 + ((r as number) / 2) * Math.sin(th))}%`,
                width: `${(size as number) / 2}%`,
                height: `${(size as number) / 2}%`,
                animationDelay: `${delay}s`,
              })}
            >
              <svg viewBox="-1 -1 2 2" className={`block size-full overflow-visible ${glow}`} aria-hidden="true" focusable="false">
                <path d={STAR} fill={tone === "gold" ? "#ffffff" : "#e0fbff"} />
              </svg>
            </span>
          );
        })}
      </span>
    </span>
  );
}

/** Soft light around the leading planet. */
function Aura({ tone }: { tone: Tone }) {
  return (
    <span
      className={`pointer-events-none absolute left-1/2 top-1/2 size-[190%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[18px] transition-opacity duration-700 ${
        tone === "gold"
          ? "bg-[radial-gradient(circle,rgb(255_247_222/0.95)_0%,rgb(246_214_130/0.5)_36%,transparent_66%)] opacity-100 dark:opacity-0"
          : "bg-[radial-gradient(circle,rgb(165_160_255/0.9)_0%,rgb(99_102_241/0.45)_36%,transparent_66%)] opacity-0 dark:opacity-100"
      }`}
    />
  );
}

/** A crisp tilted orbital ring with a small moon, drawn in two halves around the planet. */
function Ring({ tone, half }: { tone: Tone; half: "back" | "front" }) {
  const outer = half === "back" ? "M-60 0 A60 15 0 0 1 60 0" : "M60 0 A60 15 0 0 1 -60 0";
  const inner = half === "back" ? "M-54 0 A54 12.5 0 0 1 54 0" : "M54 0 A54 12.5 0 0 1 -54 0";
  const [line, hair] = tone === "gold" ? ["#c8962e", "#fff3c4"] : ["#67e8f9", "#c4b5fd"];
  return (
    <g transform="rotate(-22)" fill="none" strokeLinecap="round" opacity={half === "back" ? 0.7 : 1}>
      <path d={outer} stroke={line} strokeWidth="1.8" />
      <path d={inner} stroke={hair} strokeWidth="0.9" strokeOpacity="0.85" />
      {half === "front" && <circle cx="34.4" cy="12.3" r="2.6" fill={line} stroke={hair} strokeWidth="0.6" />}
    </g>
  );
}

function PneumaPlanet() {
  return (
    <svg viewBox={VIEW} className={LAYER} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="pn-body" cx="36%" cy="30%" r="76%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.22" stopColor="#fff9e6" />
          <stop offset="0.6" stopColor="#f2db9e" />
          <stop offset="0.86" stopColor="#e2c06d" />
          <stop offset="1" stopColor="#c49b42" />
        </radialGradient>
        <radialGradient id="pn-shade" cx="34%" cy="30%" r="80%">
          <stop offset="0.55" stopColor="#7a4e0c" stopOpacity="0" />
          <stop offset="1" stopColor="#7a4e0c" stopOpacity="0.42" />
        </radialGradient>
        <radialGradient id="pn-core">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff4d0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pn-shine">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pn-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff2c4" stopOpacity="0.7" />
        </linearGradient>
        <clipPath id="pn-clip"><circle r="38" /></clipPath>
      </defs>
      <Ring tone="gold" half="back" />
      <circle r="38" fill="url(#pn-body)" />
      {/* Cloud bands, tilted with the planet */}
      <g clipPath="url(#pn-clip)" fill="none" transform="rotate(-18)">
        <path d="M-44 -25 Q0 -18 44 -25" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="4" />
        <path d="M-44 -12 Q0 -5 44 -12" stroke="#d6a23a" strokeOpacity="0.2" strokeWidth="6" />
        <path d="M-44 1 Q0 8 44 1" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="3" />
        <path d="M-44 14 Q0 21 44 14" stroke="#c48d2c" strokeOpacity="0.2" strokeWidth="7" />
        <path d="M-44 28 Q0 35 44 28" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="3" />
      </g>
      <circle r="38" fill="url(#pn-shade)" />
      {/* Four-point star at the core */}
      <circle r="14" fill="url(#pn-core)" />
      <path
        d="M0 -9 L1.6 -1.6 L9 0 L1.6 1.6 L0 9 L-1.6 1.6 L-9 0 L-1.6 -1.6 Z"
        fill="#ffffff"
        className="origin-center [transform-box:fill-box] motion-safe:animate-twinkle"
      />
      <ellipse cx="-13" cy="-16" rx="12" ry="7.5" fill="url(#pn-shine)" transform="rotate(-32 -13 -16)" />
      <circle r="37.5" fill="none" stroke="url(#pn-rim)" strokeWidth="1" />
      <Ring tone="gold" half="front" />
    </svg>
  );
}

function OusiaPlanet() {
  return (
    <svg viewBox={VIEW} className={LAYER} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ou-body" cx="36%" cy="30%" r="76%">
          <stop offset="0" stopColor="#a5a0ff" />
          <stop offset="0.2" stopColor="#6e66f5" />
          <stop offset="0.45" stopColor="#4f46e5" />
          <stop offset="0.78" stopColor="#2b2780" />
          <stop offset="1" stopColor="#1e1b4b" />
        </radialGradient>
        <radialGradient id="ou-shade" cx="34%" cy="30%" r="80%">
          <stop offset="0.55" stopColor="#0b0a2a" stopOpacity="0" />
          <stop offset="1" stopColor="#0b0a2a" stopOpacity="0.5" />
        </radialGradient>
        <radialGradient id="ou-glow">
          <stop offset="0" stopColor="#818cf8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#818cf8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ou-shine">
          <stop offset="0" stopColor="#e0e7ff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#e0e7ff" stopOpacity="0" />
        </radialGradient>
        <clipPath id="ou-clip"><circle r="38" /></clipPath>
      </defs>
      <Ring tone="violet" half="back" />
      <circle r="38" fill="url(#ou-body)" />
      {/* Storm bands and a cyan current */}
      <g clipPath="url(#ou-clip)" fill="none" transform="rotate(18)">
        <path d="M-44 -24 Q0 -17 44 -24" stroke="#c7d2fe" strokeOpacity="0.22" strokeWidth="5" />
        <path d="M-44 -10 Q0 -3 44 -10" stroke="#1e1b4b" strokeOpacity="0.3" strokeWidth="6" />
        <path d="M-44 3 Q0 10 44 3" stroke="#67e8f9" strokeOpacity="0.3" strokeWidth="1.6" />
        <path d="M-44 15 Q0 22 44 15" stroke="#a5b4fc" strokeOpacity="0.18" strokeWidth="7" />
        <path d="M-44 29 Q0 36 44 29" stroke="#1e1b4b" strokeOpacity="0.3" strokeWidth="4" />
        <circle cx="11" cy="13" r="36" stroke="#67e8f9" strokeOpacity="0.25" strokeWidth="5" />
      </g>
      <circle r="38" fill="url(#ou-shade)" />
      <circle r="18" fill="url(#ou-glow)" />
      {/* Isometric wireframe cube: hidden edges dashed */}
      <g
        fill="none"
        stroke="#e0e7ff"
        strokeWidth="1.1"
        strokeLinejoin="round"
        className="origin-center [filter:drop-shadow(0_0_2px_rgb(165_180_252/0.95))] [transform-box:fill-box] motion-safe:animate-twinkle"
      >
        <path d="M0 -14 L12 -7 L12 7 L0 14 L-12 7 L-12 -7 Z" />
        <path d="M0 0 L12 -7 M0 0 L-12 -7 M0 0 L0 14" />
        <path d="M0 0 L0 -14 M0 0 L12 7 M0 0 L-12 7" strokeDasharray="1.6 2.2" strokeOpacity="0.55" />
      </g>
      <ellipse cx="-13" cy="-17" rx="12" ry="7" fill="url(#ou-shine)" transform="rotate(-32 -13 -17)" />
      <circle r="37.5" fill="none" stroke="#67e8f9" strokeOpacity="0.35" strokeWidth="0.8" />
      <Ring tone="violet" half="front" />
    </svg>
  );
}

export function ThemeOrbs({ className = "size-[clamp(160px,24vw,240px)]" }: { className?: string }) {
  const dark = useTheme() === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={`group relative isolate m-0 block shrink-0 cursor-pointer appearance-none rounded-full border-0 bg-transparent p-0 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--aqua)] ${className}`}
    >
      {/* The pair turns 180° about its centre to swap places */}
      <span className={`absolute inset-0 transition-[rotate] ${SWAP} dark:rotate-180`}>
        {/* Pneuma: light, top-left */}
        <span
          className={`absolute left-[8%] top-[10%] z-20 size-[42%] scale-[1.12] opacity-100 transition-[rotate,scale,opacity,filter] ${SWAP}
            dark:z-10 dark:-rotate-180 dark:scale-[0.85] dark:opacity-50 dark:saturate-[0.5] dark:group-hover:opacity-80`}
        >
          <Aura tone="gold" />
          <Vortex tone="gold" part="back" />
          <PneumaPlanet />
          <Vortex tone="gold" part="front" />
          <Field tone="gold" />
        </span>

        {/* Ousia: dark, bottom-right */}
        <span
          className={`absolute left-[50%] top-[48%] z-10 size-[42%] scale-[0.85] opacity-45 transition-[rotate,scale,opacity] ${SWAP} group-hover:opacity-75
            dark:z-20 dark:-rotate-180 dark:scale-[1.12] dark:opacity-100 dark:group-hover:opacity-100`}
        >
          <Aura tone="violet" />
          <Vortex tone="violet" part="back" />
          <OusiaPlanet />
          <Vortex tone="violet" part="front" />
          <Field tone="violet" />
        </span>
      </span>
    </button>
  );
}
