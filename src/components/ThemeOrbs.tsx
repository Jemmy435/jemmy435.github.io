"use client";

import type { CSSProperties } from "react";
import { setTheme, useTheme } from "@/lib/theme";
import { site } from "@/content/site";
import type { ResolvedPair } from "@/types/content";
import { VortexOrb } from "./Vortex";
import s from "./ThemeOrbs.module.css";

/*
 * The theme switch in the sky: Ousia and Pneuma as two vortices set like a "69".
 * The leading orb sits high on the right and trails a tail down and round the
 * other; the other sits low on the left and trails a tail up and round the
 * first. Switching turns the pair half a turn, so they trade places (the figure
 * looks the same either way up) and the theme that is on always leads.
 * Visual state comes from html[data-theme], so it is right before hydration.
 */

type XY = [number, number];
const q = (v: number) => Math.round(v * 10) / 10;
const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** A point on a cubic Bezier curve, and the curve's direction there. */
function bez([a, b, c, d]: XY[], t: number) {
  const u = 1 - t;
  const p = (i: 0 | 1) => u * u * u * a![i] + 3 * u * u * t * b![i] + 3 * u * t * t * c![i] + t * t * t * d![i];
  const dp = (i: 0 | 1) => 3 * u * u * (b![i] - a![i]) + 6 * u * t * (c![i] - b![i]) + 3 * t * t * (d![i] - c![i]);
  return { x: p(0), y: p(1), dx: dp(0), dy: dp(1) };
}

/** A tapering ribbon along a curve: widest at the orb, pointed at the far end. */
function tail(curve: XY[], w0: number): string {
  const left: string[] = [];
  const right: string[] = [];
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const { x, y, dx, dy } = bez(curve, t);
    const len = Math.hypot(dx, dy) || 1;
    const half = (w0 / 2) * Math.pow(1 - t, 1.15) * (0.75 + 0.25 * Math.sin(Math.PI * Math.min(1, t * 1.6)));
    left.push(`${q(x - (dy / len) * half)} ${q(y + (dx / len) * half)}`);
    right.push(`${q(x + (dy / len) * half)} ${q(y - (dx / len) * half)}`);
  }
  return `M${left.join(" L")} L${right.reverse().join(" L")} Z`;
}

/* In a -100…100 box: Ousia at (34, -34), top right; Pneuma at (-34, 34), bottom left.
   Each tail sweeps clockwise round the outside toward the other orb; one is the other turned 180°. */
const CURVE_O: XY[] = [[60, -8], [100, 32], [62, 96], [-10, 86]];
const CURVE_P: XY[] = CURVE_O.map(([x, y]) => [-x, -y] as XY);
const TAIL_O = tail(CURVE_O, 18);
const TAIL_P = tail(CURVE_P, 18);

/** Sparkles along each tail: point on the curve, size, twinkle delay. */
const SPARKS = ([[0.32, 3.2, 0], [0.58, 2.4, 1.2], [0.8, 1.8, 2.1]] as const).flatMap(([t, r, d]) =>
  [CURVE_O, CURVE_P].map((c, k) => {
    const { x, y, dx, dy } = bez(c, t);
    const len = Math.hypot(dx, dy) || 1;
    return { x: q(x + (dy / len) * 9), y: q(y - (dx / len) * 9), r, d: d + k * 0.6, tone: k ? "pneuma" : "ousia" };
  }),
);
const STAR = (x: number, y: number, r: number) =>
  `M${x} ${q(y - r)} L${q(x + r * 0.2)} ${q(y - r * 0.2)} L${q(x + r)} ${y} L${q(x + r * 0.2)} ${q(y + r * 0.2)} L${x} ${q(y + r)} L${q(x - r * 0.2)} ${q(y + r * 0.2)} L${q(x - r)} ${y} L${q(x - r * 0.2)} ${q(y - r * 0.2)} Z`;

export function ThemeOrbs({ art, className = "" }: { art: ResolvedPair; className?: string }) {
  const ousia = useTheme() !== "light";
  const next = ousia ? site.themes.light : site.themes.dark;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ousia}
      aria-label={`${site.themes.dark.name} mode`}
      title={`Switch to ${next.name}`}
      className={`${s.pair} ${className}`}
      onClick={() => setTheme(ousia ? "light" : "dark")}
    >
      <span className={s.turn}>
        <svg className={s.tails} viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="to-tail-o" x1={CURVE_O[0]![0]} y1={CURVE_O[0]![1]} x2={CURVE_O[3]![0]} y2={CURVE_O[3]![1]} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#7c4dff" stopOpacity="0.95" />
              <stop offset="0.45" stopColor="#b9a4ff" stopOpacity="0.75" />
              <stop offset="1" stopColor="#e9e4ff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="to-tail-p" x1={CURVE_P[0]![0]} y1={CURVE_P[0]![1]} x2={CURVE_P[3]![0]} y2={CURVE_P[3]![1]} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffcc52" stopOpacity="0.95" />
              <stop offset="0.45" stopColor="#ffe7a6" stopOpacity="0.82" />
              <stop offset="1" stopColor="#fffbe8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={TAIL_O} fill="url(#to-tail-o)" className={`${s.tail} ${s.tailOusia}`} />
          <path d={TAIL_P} fill="url(#to-tail-p)" className={`${s.tail} ${s.tailPneuma}`} />
        </svg>
        {/* Sparkles along the tails: small elements of their own, so their twinkle runs on the compositor */}
        {SPARKS.map((p, i) => (
          <svg
            key={i}
            viewBox="-1 -1 2 2"
            className={`${s.spark} ${p.tone === "ousia" ? s.sparkOusia : s.sparkPneuma}`}
            style={vars({ left: `${q((p.x + 100) / 2)}%`, top: `${q((p.y + 100) / 2)}%`, width: `${p.r}%`, "--d": `${p.d}s` })}
            aria-hidden="true"
            focusable="false"
          >
            <path d={STAR(0, 0, 1)} />
          </svg>
        ))}
        <span className={`${s.orb} ${s.ousia}`}>
          <i className={s.halo} />
          <VortexOrb tone="ousia" src={art.ousia} />
        </span>
        <span className={`${s.orb} ${s.pneuma}`}>
          <i className={s.halo} />
          <VortexOrb tone="pneuma" src={art.pneuma} />
        </span>
      </span>
    </button>
  );
}
