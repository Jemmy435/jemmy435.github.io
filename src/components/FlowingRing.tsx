"use client";

import { useEffect, useRef } from "react";
import { createWater, type Water } from "@/lib/water";
import s from "./ThemeOrb.module.css";

/*
 * One theme's ring in the hero orb, made to move like a fluid (see lib/water.ts):
 * Ousia's water jiggles as in zero gravity, Pneuma's wisps of light sway more
 * gently (`calm`). The picture is rendered as a plain <img> first (and stays
 * that way without WebGL, or with reduced motion); once the canvas has drawn,
 * it takes over. The canvas turns with the ring's CSS spin, so the shader only
 * moves the fluid.
 *
 * The loop runs only while it can be seen: on screen, in its own theme (plus a
 * moment after switching away, while the ring collapses), with the tab in
 * front. It churns harder while the orb is hovered, and sloshes when its theme
 * arrives.
 */
export function FlowingRing({
  src,
  flow,
  theme,
  calm = 1,
  className,
}: {
  src: string;
  flow: string;
  theme: "dark" | "light";
  calm?: number;
  className?: string;
}) {
  const wrap = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const canvas = el?.querySelector("canvas");
    if (!el || !canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let water: Water | null = null;
    let raf = 0;
    let gone = false;
    let onScreen = true;
    let t = Math.random() * 100;
    let last = 0;
    let energy = 1;
    let slosh = 0;
    let lingerUntil = 0;
    let wasSwitching = false;
    let odd = false;
    const html = document.documentElement;
    const coarse = matchMedia("(pointer: coarse)").matches;

    const mine = () => (html.dataset.theme === "light") === (theme === "light");
    const wanted = () => onScreen && (mine() || performance.now() < lingerUntil);

    const frame = (now: number) => {
      raf = 0;
      if (!water || !wanted()) return;
      // Phones draw every other frame: the ring still turns at full rate on the compositor
      odd = !odd;
      if (!coarse || odd) {
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
        last = now;
        const switching = html.hasAttribute("data-switching");
        if (switching && !wasSwitching && mine()) slosh = 1.4;
        wasSwitching = switching;
        const goal = el.closest("[data-hot]") ? 1.6 : 1;
        energy += (goal - energy) * Math.min(1, dt * 3);
        slosh *= Math.exp(-dt / 0.5);
        t += dt;
        water.draw(t, (energy + slosh) * calm);
        if (!el.hasAttribute("data-live")) el.setAttribute("data-live", "");
      }
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf && water && wanted()) {
        last = 0;
        wasSwitching = false;
        raf = requestAnimationFrame(frame);
      }
    };

    const load = (url: string) =>
      new Promise<HTMLImageElement>((ok, fail) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => ok(img);
        img.onerror = fail;
        img.src = url;
      });

    const io = new IntersectionObserver((entries) => {
      const e = entries[entries.length - 1];
      if (e) onScreen = e.isIntersecting;
      wake();
    });
    const themeWatch = new MutationObserver(() => {
      if (!mine()) lingerUntil = performance.now() + 1200;
      wake();
    });
    const ro = new ResizeObserver(() => water?.resize());
    const lost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      water = null;
      el.removeAttribute("data-live");
    };

    Promise.all([load(src), load(flow)])
      .then(([tex, map]) => {
        if (gone) return;
        water = createWater(canvas, tex, map);
        if (!water) return;
        water.resize();
        io.observe(el);
        ro.observe(canvas);
        themeWatch.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
        canvas.addEventListener("webglcontextlost", lost);
        wake();
      })
      .catch(() => {
        /* no water map or no WebGL: the still picture stays */
      });

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      themeWatch.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      water?.dispose();
    };
  }, [src, flow, theme, calm]);

  return (
    <span ref={wrap} className={s.flow}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
      <img src={src} alt="" className={className} decoding="async" />
      <canvas className={className} aria-hidden="true" />
    </span>
  );
}
