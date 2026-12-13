"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { setTheme, useTheme } from "@/lib/theme";
import { site } from "@/content/site";
import type { ResolvedOrb } from "@/types/content";
import { FlowingRing } from "./FlowingRing";
import s from "./ThemeOrb.module.css";

/*
 * The theme switch in the hero: one energy orb. Pneuma is a glowing gold sphere
 * with needles of light flickering out of it, in wisps of gold and teal light
 * that circle clockwise and sway; Ousia a ring of water, crystals and violet
 * glow round a glass marble, turning counter-clockwise (its sparkles too)
 * while the marble stays still and sends out ripples, and the water jiggles
 * like water in zero gravity (FlowingRing). Each swirl turns
 * in two layers at different speeds, sparkles orbit and twinkle, the aura
 * breathes, and the whole orb drifts as if in calm water. Hovering spins it
 * up; the layers shift with the pointer at different depths.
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

const sparkStar = "M0 -10 Q0.8 -0.8 10 0 Q0.8 0.8 0 10 Q-0.8 0.8 -10 0 Q-0.8 -0.8 0 -10 Z";

/*
 * Pneuma's needles of light and the glints beside its sphere, where the concept
 * has them (scripts/cut-pneuma.py prints these), in sphere radii from its
 * centre: needles from the inner end to the outer end, with their half-width;
 * glints as centre and radius; and the crossed pair above, as centre and reach.
 */
const NEEDLES: [number, number, number, number, number][] = [
  [-0.71, -0.702, -1.204, -1.128, 0.042], [-0.794, -0.735, -0.827, -1.112, 0.033], [-0.961, -0.317, -1.438, -0.4, 0.042],
  [-0.242, -1.028, -0.3, -1.363, 0.033], [0.06, -0.986, 0.026, -1.338, 0.033], [0.863, -0.534, 1.114, -0.71, 0.033],
  [0.905, -0.384, 1.349, -0.568, 0.042], [1.156, 0.32, 1.315, 0.361, 0.033],
];
const GLINTS: [number, number, number][] = [[-0.97, -0.618, 0.126], [0.955, -0.969, 0.167]];
const CROSS: [number, number, number] = [-0.325, -1.463, 0.251];
/** The sphere's radius as a share of the core box: it is 23.34% of the orb, in a 26% box */
const SR = 44.88;

/** A needle of light along the box: sides curving in to sharp points, in a golden halo
 *  (viewBox units: length 0-100, half-width 1 = the needle as traced, glow included) */
const needle = (w: number) =>
  `M0 0 C35 ${-w / 4} 42 ${-w} 50 ${-w} C58 ${-w} 65 ${-w / 4} 100 0 C65 ${w / 4} 58 ${w} 50 ${w} C42 ${w} 35 ${w / 4} 0 0 Z`;
function Spindle() {
  return (
    <svg viewBox="0 -4 100 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={needle(3.4)} className={s.haloOuter} />
      <path d={needle(1.8)} className={s.haloInner} />
      <path d={needle(0.62)} className={s.needleCore} />
    </svg>
  );
}

type Needle = { x: number; y: number; len: number; deg: number; hw: number; cross?: boolean };
const pct = (v: number) => `${v.toFixed(2)}%`;
const RAYS: Needle[] = [
  ...NEEDLES.map(([x0, y0, x1, y1, hw]) => ({
    x: x0, y: y0, len: Math.hypot(x1 - x0, y1 - y0), deg: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, hw,
  })),
  // the crossed pair: two needles through one point, flickering from the middle
  ...[62, 118].map((deg) => {
    const [cx, cy, reach] = CROSS;
    const a = (deg * Math.PI) / 180;
    return { x: cx - Math.cos(a) * reach, y: cy - Math.sin(a) * reach, len: 2 * reach, deg, hw: 0.03, cross: true };
  }),
];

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
                        <img src={k === "ou" ? art.ousiaHaze : art.pneumaHaze} alt="" className={s.echo} decoding="async" />
                      </span>
                      <span className={s.spin}>
                        {k === "ou" ? (
                          <FlowingRing src={art.ousia} flow={art.ousiaFlow} theme="dark" className={s.tex} />
                        ) : (
                          <FlowingRing src={art.pneuma} flow={art.pneumaFlow} theme="light" calm={0.5} className={s.tex} />
                        )}
                      </span>
                    </span>
                  ))}
                </span>
              </span>
              <span className={s.coreWrap} aria-hidden="true">
                <span className={`${s.core} ${s.ou}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                  <img src={art.ousiaCore} alt="" className={s.marble} decoding="async" />
                  <i className={s.ripple} />
                  <i className={s.ripple} />
                </span>
                <span className={`${s.core} ${s.pn}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                  <img src={art.pneumaCore} alt="" className={s.sphere} decoding="async" />
                  {/* Each needle and glint is its own HTML box, so its flicker stays on the compositor */}
                  {RAYS.map((r, i) => (
                    <i
                      key={`n${i}`}
                      className={r.cross ? `${s.ray} ${s.cross}` : s.ray}
                      style={
                        {
                          left: pct(50 + r.x * SR), top: pct(50 + r.y * SR), width: pct(r.len * SR), height: pct(r.hw * 8 * SR),
                          // centred on its line by margin, before it turns (a % margin is of the box's width: it is square)
                          marginTop: pct(-r.hw * 4 * SR),
                          rotate: `${r.deg.toFixed(1)}deg`, "--period": `${(2.3 + ((i * 0.37) % 1.4)).toFixed(2)}s`,
                          "--delay": `${-((i * 0.83) % 2.3).toFixed(2)}s`,
                        } as CSSProperties
                      }
                    >
                      <b>
                        <Spindle />
                      </b>
                    </i>
                  ))}
                  {GLINTS.map(([x, y, rad], i) => (
                    <i
                      key={`g${i}`}
                      className={s.glint}
                      style={
                        {
                          left: pct(50 + (x - rad) * SR), top: pct(50 + (y - rad) * SR), width: pct(2 * rad * SR), height: pct(2 * rad * SR),
                          "--period": `${(2.9 + i * 0.8).toFixed(1)}s`, "--delay": `${-(i * 1.3).toFixed(1)}s`,
                        } as CSSProperties
                      }
                    >
                      <svg viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">
                        <circle r="12" fill="url(#orb-glint-glow)" />
                        <path d={sparkStar} className={s.needleCore} />
                      </svg>
                    </i>
                  ))}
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
                  <radialGradient id="orb-glint-glow">
                    <stop offset="0" stopColor="#f2bf4a" stopOpacity="0.7" />
                    <stop offset="0.4" stopColor="#f2c55a" stopOpacity="0.28" />
                    <stop offset="1" stopColor="#f5d27a" stopOpacity="0" />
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
