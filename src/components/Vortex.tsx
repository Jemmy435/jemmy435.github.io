"use client";

import type { ResolvedPair } from "@/types/content";
import s from "./Monument.module.css";

/*
 * The energy vortex beside the statue. Ousia: violet arms around a black core.
 * Pneuma: champagne-gold arms around a white star. Both turn slowly; the one
 * for the current theme is shown, and the switch swirls one into the other.
 * A commissioned picture for a theme takes the place of its drawn vortex.
 */

const q = (v: number) => Math.round(v * 10) / 10;

/** 1 turns clockwise, -1 anticlockwise. */
type Spin = 1 | -1;
interface ArmSpec { a0: number; turns: number; r0: number; r1: number; w: number }

/** Where a spiral arm is at t (0 at the core, 1 at the tip). */
function along(spin: Spin, { a0, turns, r0, r1 }: ArmSpec, t: number) {
  const r = r0 + (r1 - r0) * t;
  const th = (a0 * Math.PI) / 180 - spin * turns * 2 * Math.PI * t;
  return { x: q(r * Math.cos(th)), y: q(r * Math.sin(th)), th };
}

/** A spiral ribbon, pointed at both ends and widest a third of the way out. */
function arm(spin: Spin, spec: ArmSpec): string {
  const N = 36;
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const { th } = along(spin, spec, t);
    const r = spec.r0 + (spec.r1 - spec.r0) * t;
    const half = (spec.w / 2) * Math.pow(Math.sin(Math.PI * t), 0.7) * (1 - 0.5 * t);
    outer.push(`${q((r + half) * Math.cos(th))} ${q((r + half) * Math.sin(th))}`);
    inner.push(`${q((r - half) * Math.cos(th))} ${q((r - half) * Math.sin(th))}`);
  }
  return `M${outer.join(" L")} L${inner.reverse().join(" L")} Z`;
}

function swirl(spin: Spin, core: number) {
  const set = (specs: ArmSpec[]) => specs.map((sp) => arm(spin, sp)).join(" ");
  const main = [0, 90, 180, 270].map((a0) => ({ a0, turns: 0.5, r0: core, r1: 86, w: 15 }));
  return {
    haze: set(main.map((m) => ({ ...m, r1: 94, w: 34 }))),
    main: set(main),
    second: set([45, 135, 225, 315].map((a0) => ({ a0, turns: 0.42, r0: core + 4, r1: 72, w: 6 }))),
    streaks: set([20, 70, 115, 160, 205, 250, 295, 340].map((a0) => ({ a0, turns: 0.36, r0: core + 8, r1: 92, w: 1.6 }))),
    specks: main.flatMap((m, k) =>
      [0.3, 0.5, 0.68, 0.84].map((t, i) => {
        const p = along(spin, m, t);
        const lift = i % 2 ? 6 : -5;
        return { x: q(p.x + lift * Math.cos(p.th)), y: q(p.y + lift * Math.sin(p.th)), r: q(0.8 + ((i + k) % 3) * 0.5) };
      }),
    ),
  };
}
const OUSIA = swirl(-1, 24);
const PNEUMA = swirl(1, 14);

const STAR = (r: number, k = 0.16) => {
  const w = r * k;
  return `M0 ${-r} L${w} ${-w} L${r} 0 L${w} ${w} L0 ${r} L${-w} ${w} L${-r} 0 L${-w} ${-w} Z`;
};

/** The arms turn in an HTML wrapper so the browser can spin them on the compositor; the core sits still on top. */
function OusiaDrawn() {
  const v = OUSIA;
  return (
    <>
      <span className={s.vxSpinOusia}>
        <svg viewBox="-100 -100 200 200" className={s.vxArt} aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id="vx-o-arm" cx="0" cy="0" r="94" gradientUnits="userSpaceOnUse">
              <stop offset="0.24" stopColor="#efe9ff" />
              <stop offset="0.4" stopColor="#b9a4ff" />
              <stop offset="0.62" stopColor="#7c4dff" />
              <stop offset="0.84" stopColor="#3b2a9e" stopOpacity="0.75" />
              <stop offset="1" stopColor="#1e1b4b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={v.haze} fill="url(#vx-o-arm)" opacity="0.28" />
          <path d={v.main} fill="url(#vx-o-arm)" />
          <path d={v.second} fill="url(#vx-o-arm)" opacity="0.8" />
          <path d={v.streaks} fill="#c4b5fd" opacity="0.55" />
          {v.specks.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={i % 3 ? "#e9e4ff" : "#8be9ff"} />)}
        </svg>
      </span>
      {/* The black core with its bright rim */}
      <svg viewBox="-100 -100 200 200" className={s.vxArt} aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="vx-o-rim">
            <stop offset="0.62" stopColor="#c4b5fd" stopOpacity="0" />
            <stop offset="0.74" stopColor="#c4b5fd" stopOpacity="0.95" />
            <stop offset="0.86" stopColor="#7c3aed" stopOpacity="0.45" />
            <stop offset="1" stopColor="#4c1d95" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="38" fill="url(#vx-o-rim)" />
        <circle r="25" fill="#05030f" />
        <circle r="25" fill="none" stroke="#a78bfa" strokeOpacity="0.85" strokeWidth="1.4" />
      </svg>
    </>
  );
}

function PneumaDrawn() {
  const v = PNEUMA;
  return (
    <>
      <span className={s.vxSpinPneuma}>
        <svg viewBox="-100 -100 200 200" className={s.vxArt} aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id="vx-p-arm" cx="0" cy="0" r="94" gradientUnits="userSpaceOnUse">
              <stop offset="0.12" stopColor="#ffffff" />
              <stop offset="0.36" stopColor="#fff4cf" />
              <stop offset="0.62" stopColor="#f6d27a" />
              <stop offset="0.84" stopColor="#e3ad3f" stopOpacity="0.7" />
              <stop offset="1" stopColor="#d99a2b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={v.haze} fill="url(#vx-p-arm)" opacity="0.3" />
          <path d={v.main} fill="url(#vx-p-arm)" />
          <path d={v.second} fill="url(#vx-p-arm)" opacity="0.85" />
          <path d={v.streaks} fill="#fff6d6" opacity="0.7" />
          {v.specks.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#fffbe8" />)}
        </svg>
      </span>
      <svg viewBox="-100 -100 200 200" className={s.vxArt} aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="vx-p-core">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#fff6d6" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ffe7a3" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="30" fill="url(#vx-p-core)" />
        <path d={STAR(19)} fill="#ffffff" />
      </svg>
    </>
  );
}

/** One theme's vortex: the commissioned picture if there is one, otherwise the drawn one. */
function Face({ tone, src }: { tone: "ousia" | "pneuma"; src: string | null }) {
  return (
    <span className={`${s.vxFace} ${tone === "ousia" ? s.forOusia : s.forPneuma}`}>
      {src ? (
        <span className={tone === "ousia" ? s.vxSpinOusia : s.vxSpinPneuma}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
          <img src={src} alt="" className={s.vxImg} decoding="async" />
        </span>
      ) : tone === "ousia" ? (
        <OusiaDrawn />
      ) : (
        <PneumaDrawn />
      )}
    </span>
  );
}

export function VortexArt({ art }: { art: ResolvedPair }) {
  return (
    <>
      <Face tone="ousia" src={art.ousia} />
      <Face tone="pneuma" src={art.pneuma} />
    </>
  );
}
