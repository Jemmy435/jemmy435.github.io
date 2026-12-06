"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { setTheme, useTheme } from "@/lib/theme";
import { site } from "@/content/site";
import type { ResolvedOrb } from "@/types/content";
import s from "./ThemeOrb.module.css";

/*
 * The theme switch in the hero: one energy orb. Pneuma is a swirl of gold light
 * round a white star; Ousia a violet-blue nebula vortex round a black hole. Both
 * swirls turn slowly (two layers at different speeds), sparkles orbit and
 * twinkle, the aura breathes, and the whole orb drifts as if in calm water.
 * Hovering spins it up; the layers shift with the pointer at different depths.
 *
 * Clicking it, like the pill in the nav, morphs one into the other: the old
 * form collapses into the core while the vortex whirls on, a flash and a
 * shockwave mark the change, and the new form blooms out of the centre.
 * Visual state comes from html[data-theme], so it is right before hydration.
 */

/** Sparkles round the orb: angle (deg), distance from the centre (% of the box), size (px), twinkle period (s) */
const SPARKS: [number, number, number, number][] = [
  [-62, 38, 15, 3.4], [-18, 44, 9, 2.6], [24, 41, 12, 3.8], [58, 36, 7, 2.2], [96, 45, 11, 3.1],
  [134, 40, 8, 2.8], [168, 46, 14, 3.6], [206, 37, 7, 2.4], [238, 44, 10, 3.2], [272, 47, 8, 2.9],
  [302, 33, 6, 2.1], [338, 30, 9, 3.3], [12, 28, 5, 2.5], [190, 27, 5, 2.7],
];

/** Three orbits that turn at different speeds and directions */
const ORBIT = [s.orbitA, s.orbitB, s.orbitC];

function Star() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="orb-star-glow">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.3" stopColor="#fff6d6" stopOpacity="0.92" />
          <stop offset="0.62" stopColor="#ffd76a" stopOpacity="0.38" />
          <stop offset="1" stopColor="#ffc14a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="48" fill="url(#orb-star-glow)" />
      <path d="M0 -33 Q2.2 -2.2 33 0 Q2.2 2.2 0 33 Q-2.2 2.2 -33 0 Q-2.2 -2.2 0 -33 Z" fill="#ffffff" />
      <path d="M0 -15 Q1 -1 15 0 Q1 1 0 15 Q-1 1 -15 0 Q-1 -1 0 -15 Z" fill="#ffffff" opacity="0.85" transform="rotate(45)" />
    </svg>
  );
}

function Hole() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="orb-hole-glow">
          <stop offset="0.5" stopColor="#8b5cff" stopOpacity="0" />
          <stop offset="0.6" stopColor="#c4b5ff" stopOpacity="0.7" />
          <stop offset="0.78" stopColor="#7c5cff" stopOpacity="0.3" />
          <stop offset="1" stopColor="#6d4aff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="48" fill="url(#orb-hole-glow)" />
      <circle r="26" fill="#030108" />
      <circle r="26" fill="none" stroke="#f1ecff" strokeWidth="1.6" />
    </svg>
  );
}

const sparkStar = "M0 -10 Q0.8 -0.8 10 0 Q0.8 0.8 0 10 Q-0.8 0.8 -10 0 Q-0.8 -0.8 0 -10 Z";

export function ThemeOrb({ art, className = "" }: { art: ResolvedOrb; className?: string }) {
  const ousia = useTheme() !== "light";
  const next = ousia ? site.themes.light : site.themes.dark;
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    // Decode the hidden theme's swirl now, so the first morph has it ready to bloom
    el.querySelectorAll("img").forEach((img) => void img.decode().catch(() => {}));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = matchMedia("(pointer: fine)").matches;

    // Hover spins the vortex up; leaving lets it settle. Rates ease rather than jump.
    let rate = 1;
    let goal = 1;
    let rateRaf = 0;
    const spins = () =>
      el.getAnimations({ subtree: true }).filter((a): a is CSSAnimation => a instanceof CSSAnimation && /spin/.test(a.animationName));
    const ease = () => {
      rate += (goal - rate) * 0.12;
      if (Math.abs(goal - rate) < 0.01) rate = goal;
      for (const a of spins()) a.updatePlaybackRate(rate);
      rateRaf = rate === goal ? 0 : requestAnimationFrame(ease);
    };
    const hot = (on: boolean) => {
      goal = on ? 3.2 : 1;
      el.toggleAttribute("data-hot", on);
      if (!rateRaf) rateRaf = requestAnimationFrame(ease);
    };
    const hit = el.querySelector<HTMLElement>("[data-hit]");
    const enter = () => hot(true);
    const leave = () => hot(false);
    hit?.addEventListener("pointerenter", enter);
    hit?.addEventListener("pointerleave", leave);

    // Depth: the layers lean toward the pointer by different amounts
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      el.style.setProperty("--px", x.toFixed(3));
      el.style.setProperty("--py", y.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    if (fine) addEventListener("pointermove", move, { passive: true });

    return () => {
      hit?.removeEventListener("pointerenter", enter);
      hit?.removeEventListener("pointerleave", leave);
      removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(rateRaf);
    };
  }, []);

  return (
    <div ref={stage} className={`${s.stage} ${className}`}>
      <div className={s.bob}>
        <div className={s.sway}>
          <div className={s.tilt}>
            <span className={s.auraWrap} aria-hidden="true">
              <i className={`${s.aura} ${s.ou}`} />
              <i className={`${s.aura} ${s.pn}`} />
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={ousia}
              aria-label={`${site.themes.dark.name} mode`}
              title={`Switch to ${next.name}`}
              className={s.orb}
              onClick={() => setTheme(ousia ? "light" : "dark")}
            >
              <span className={s.hit} data-hit="" />
              <span className={s.swirl} aria-hidden="true">
                <span className={s.whirl}>
                  {(["ou", "pn"] as const).map((k) => (
                    <span key={k} className={`${s.form} ${s[k]}`}>
                      <span className={`${s.spin} ${s.slow}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                        <img src={k === "ou" ? art.ousia : art.pneuma} alt="" className={s.echo} decoding="async" />
                      </span>
                      <span className={s.spin}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                        <img src={k === "ou" ? art.ousia : art.pneuma} alt="" className={s.tex} decoding="async" />
                      </span>
                    </span>
                  ))}
                </span>
              </span>
              <span className={s.coreWrap} aria-hidden="true">
                <span className={`${s.core} ${s.ou}`}>
                  <Hole />
                  <i className={s.photon} />
                </span>
                <span className={`${s.core} ${s.pn}`}>
                  <span className={s.twinkle}>
                    <span className={s.turn}>
                      <Star />
                    </span>
                  </span>
                </span>
              </span>
              <i className={s.flash} aria-hidden="true" />
            </button>

            <span className={s.shock} aria-hidden="true">
              <i />
              <i />
            </span>
            <span className={s.sparks} aria-hidden="true">
              {/* A soft glow drawn into each sparkle, instead of a filter that would redraw every frame */}
              <svg width="0" height="0" className={s.defs} aria-hidden="true" focusable="false">
                <defs>
                  <radialGradient id="orb-spark-glow">
                    <stop offset="0" stopColor="currentColor" stopOpacity="0.55" />
                    <stop offset="0.45" stopColor="currentColor" stopOpacity="0.16" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                  </radialGradient>
                </defs>
              </svg>
              {ORBIT.map((orbit, o) => (
                <span key={o} className={orbit}>
                  {SPARKS.filter((_, i) => i % 3 === o).map(([deg, dist, size, period], i) => {
                    const a = (deg * Math.PI) / 180;
                    const style = {
                      left: `${(50 + dist * Math.cos(a)).toFixed(2)}%`,
                      top: `${(50 + dist * Math.sin(a)).toFixed(2)}%`,
                      "--size": `${size}px`,
                      "--period": `${period}s`,
                      "--delay": `${-((i * 0.9 + o * 0.6) % period).toFixed(2)}s`,
                    } as CSSProperties;
                    // Animate the HTML wrapper, never the <svg>: that keeps the twinkle on the compositor
                    return (
                      <i key={i} className={size >= 8 ? s.spark : `${s.spark} ${s.dot}`} style={style}>
                        {size >= 8 && (
                          <svg viewBox="-20 -20 40 40" aria-hidden="true" focusable="false">
                            <circle r="20" fill="url(#orb-spark-glow)" />
                            <path d={sparkStar} />
                          </svg>
                        )}
                      </i>
                    );
                  })}
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
