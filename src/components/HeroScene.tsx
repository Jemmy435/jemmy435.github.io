"use client";

import { useEffect, type CSSProperties } from "react";
import { H, W, sky } from "@/lib/sky";
import type { ResolvedHeroArt } from "@/types/content";
import s from "./HeroScene.module.css";

/*
 * The hero's backdrop: the Ousia night or the Pneuma day sky, soft wisps of
 * cloud (nebula by night), a sea of cloud along the bottom and motes of light
 * drifting up. All soft gradients: no outlines, nothing to repaint as it moves. Colours come
 * from the theme variables on the hero and fade over 600ms when it flips.
 * Commissioned paintings in public/art/ replace it, one per theme.
 */

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Four-point star centred on (x, y). */
const star4 = (x: number, y: number, r: number, k = 0.2) => {
  const w = r * k;
  return `M${x} ${y - r} L${x + w} ${y - w} L${x + r} ${y} L${x + w} ${y + w} L${x} ${y + r} L${x - w} ${y + w} L${x - r} ${y} L${x - w} ${y - w} Z`;
};

/** Fixed pseudo-random numbers so the server and the browser place the motes alike. */
function seq(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}
const r = seq(91);
const f = (v: number) => Math.round(v * 100) / 100;
/** Stars that twinkle, and four-point sparkles: small elements of their own, animated on the compositor. */
const TWINKLES = Array.from({ length: 16 }, () => ({ x: f(2 + r() * 96), y: f(3 + r() * 62), s: f(2 + r() * 1.8), dur: f(2.8 + r() * 3), delay: f(-r() * 6) }));
const SPARKLES = Array.from({ length: 7 }, () => ({ x: f(4 + r() * 92), y: f(4 + r() * 50), s: f(10 + r() * 8), dur: f(3.6 + r() * 2.6), delay: f(-r() * 6) }));
/** Motes of light drifting slowly upward across the sky. */
const MOTES = Array.from({ length: 22 }, () => ({
  x: f(r() * 100), y: f(18 + r() * 70), s: f(2 + r() * 2.6), dur: f(9 + r() * 9), delay: f(-r() * 18), dx: f((r() - 0.5) * 50), dy: f(-40 - r() * 70),
}));

/** The star field: drawn once and left still; the twinkling is done by Twinkles. */
function Stars() {
  return (
    <svg className={`${s.stars} ${s.paint}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <g className={s.starField}>
        {sky.stars.map((st, i) => <circle key={i} cx={st.x} cy={st.y} r={st.r} />)}
      </g>
    </svg>
  );
}

function Twinkles() {
  return (
    <div className={s.twinkles}>
      {TWINKLES.map((t, i) => (
        <i key={i} className={s.twinkle} style={vars({ left: `${t.x}%`, top: `${t.y}%`, "--s": t.s, "--dur": `${t.dur}s`, "--delay": `${t.delay}s` })} />
      ))}
      {SPARKLES.map((p, i) => (
        <svg key={i} className={s.sparkle} viewBox="-1 -1 2 2" style={vars({ left: `${p.x}%`, top: `${p.y}%`, "--s": p.s, "--dur": `${p.dur}s`, "--delay": `${p.delay}s` })} aria-hidden="true" focusable="false">
          <path d={star4(0, 0, 1)} />
        </svg>
      ))}
    </div>
  );
}

/** Wisps of cloud by day, of violet nebula by night, drifting slowly. */
function Wisps() {
  return (
    <div className={s.wisps}>
      {sky.wisps.map((w, i) => (
        <i
          key={i}
          className={s.wisp}
          style={vars({ left: `${w.left}%`, top: `${w.top}%`, "--w": w.w, "--h": w.h, "--rot": `${w.rot}deg`, "--o": w.o, "--drift": `${w.drift}px`, "--dur": `${w.dur}s` })}
        />
      ))}
    </div>
  );
}

/** The sea of cloud along the bottom: two rows of soft puffs drifting apart. */
function CloudSea() {
  return (
    <div className={s.sea}>
      {(["back", "front"] as const).map((row) => (
        <div key={row} className={`${s.row} ${row === "back" ? s.back : s.front}`}>
          {sky.sea[row].map((p, i) => (
            <i key={i} className={s.puff} style={vars({ left: `${p.left}%`, "--w": p.w, "--h": p.h })} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Commissioned paintings, one per theme; each covers the drawn sky in its own theme. */
function Paintings({ art }: { art: ResolvedHeroArt["backdrop"] }) {
  return (
    <div className={s.paintings} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export: the files are served as they are */}
      {art.ousia && <img src={art.ousia} alt="" className={`${s.painting} ${s.forOusia}`} style={{ objectPosition: art.focus }} decoding="async" fetchPriority="high" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {art.pneuma && <img src={art.pneuma} alt="" className={`${s.painting} ${s.forPneuma}`} style={{ objectPosition: art.focus }} decoding="async" />}
    </div>
  );
}

export function HeroScene({ art }: { art: ResolvedHeroArt["backdrop"] }) {
  const painted = !!(art.ousia && art.pneuma);

  // Everything in the hero stands still while it is scrolled out of view
  useEffect(() => {
    const host = document.getElementById("hero");
    if (!host) return;
    const io = new IntersectionObserver(([e]) => {
      if (e) host.toggleAttribute("data-idle", !e.isIntersecting);
    });
    io.observe(host);
    return () => io.disconnect();
  }, []);

  // Layers drift a little with the pointer
  useEffect(() => {
    const host = document.getElementById("hero");
    if (!host) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    let target = 0;
    let current = 0;
    let raf = 0;
    const tick = () => {
      current += (target - current) * 0.06;
      host.style.setProperty("--px", current.toFixed(3));
      raf = Math.abs(target - current) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      target = ((e.clientX - box.left) / box.width - 0.5) * 2;
      kick();
    };
    const onLeave = () => {
      target = 0;
      kick();
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className={s.scene} aria-hidden="true">
      {!painted && (
        <>
          <div className={s.light} />
          <Stars />
          <Twinkles />
          <Wisps />
          <CloudSea />
        </>
      )}
      {(art.ousia || art.pneuma) && <Paintings art={art} />}
      <div className={s.motes}>
        {MOTES.map((m, i) => (
          <i key={i} className={s.mote} style={vars({ left: `${m.x}%`, top: `${m.y}%`, "--s": m.s, "--dx": m.dx, "--dy": m.dy, "--dur": `${m.dur}s`, "--delay": `${m.delay}s` })} />
        ))}
      </div>
    </div>
  );
}
