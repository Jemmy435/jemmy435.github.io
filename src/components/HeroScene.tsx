"use client";

import { useEffect, useRef } from "react";
import type { ResolvedHeroArt } from "@/types/content";
import s from "./HeroScene.module.css";

/*
 * The hero's background: a clean canvas (pearl ivory for Pneuma, midnight navy
 * for Ousia) lit by three oversized, heavily blurred orbs of light that drift
 * and breathe, plus a faint glow that follows the pointer with a little lag.
 * Switching themes sends the two main orbs across to trade places with a soft
 * pulse while their colours crossfade (800ms). No lines, no patterns.
 * Commissioned paintings in public/art/ replace the orbs, one per theme.
 */

const ORBS = ["one", "two", "three"] as const;

/** Commissioned paintings, one per theme; each covers the orbs in its own theme. */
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
  const glow = useRef<HTMLDivElement>(null);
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

  // The pointer glow trails the cursor: it eases a few percent of the way there each frame
  useEffect(() => {
    const host = document.getElementById("hero");
    const el = glow.current;
    if (!host || !el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    let placed = false;
    const tick = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      el.style.setProperty("--mx", `${x.toFixed(1)}px`);
      el.style.setProperty("--my", `${y.toFixed(1)}px`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.6 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      tx = e.clientX - box.left;
      ty = e.clientY - box.top;
      if (!placed) {
        x = tx;
        y = ty;
        placed = true;
      }
      el.dataset.on = "";
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      delete el.dataset.on;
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
        <div className={s.aura}>
          {ORBS.map((k) => (
            <div key={k} className={`${s.orb} ${s[k]}`}>
              {/* The blur sits on the still gradients, so it is drawn once and the drift just moves the result */}
              <div className={s.drift}>
                <i className={`${s.pn} blur-[120px]`} />
                <i className={`${s.ou} blur-[120px]`} />
              </div>
            </div>
          ))}
        </div>
      )}
      {(art.ousia || art.pneuma) && <Paintings art={art} />}
      <div ref={glow} className={s.cursor} />
      <div className={s.grain} />
    </div>
  );
}
