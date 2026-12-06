"use client";

import { useEffect, useRef, useState } from "react";

/** How far below each card's top edge its node sits. */
const NODE_OFFSET = 56;

/**
 * A slim glass conduit down the left margin of the project list. A glowing
 * stream fills it as you scroll (it doubles as a progress indicator), and a
 * diamond node lights up as the stream reaches each project. Wide screens only.
 */
export function HydroConduit() {
  const rail = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<number[]>([]);

  // Where each card starts
  useEffect(() => {
    const host = rail.current?.parentElement;
    if (!host) return;
    const measure = () => {
      const cards = Array.from(host.querySelectorAll<HTMLElement>(":scope > article"));
      setNodes(cards.map((c) => c.offsetTop + NODE_OFFSET));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  // Stream level follows the reading position
  useEffect(() => {
    const el = rail.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = host.getBoundingClientRect();
      const level = Math.max(0, Math.min(box.height, innerHeight * 0.55 - box.top));
      el.style.setProperty("--level", `${level.toFixed(0)}px`);
      el.querySelectorAll<HTMLElement>("[data-y]").forEach((n) => {
        n.dataset.on = String(level >= Number(n.dataset.y));
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, [nodes]);

  return (
    <div
      ref={rail}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 bottom-0 hidden w-1.5 left-[calc(-1*clamp(30px,(100vw_-_1120px)/4,64px))] min-[1240px]:block"
    >
      {/* Glass channel framed by brushed-gold hairlines */}
      <span className="absolute inset-0 border-x border-solid border-[var(--hairline-gold)] bg-[color-mix(in_srgb,var(--stream)_7%,transparent)]" />
      {/* End caps */}
      <span className="absolute -top-px left-1/2 h-px w-3.5 -translate-x-1/2 bg-[var(--hairline-gold)]" />
      <span className="absolute -bottom-px left-1/2 h-px w-3.5 -translate-x-1/2 bg-[var(--hairline-gold)]" />

      {/* The stream */}
      <span
        className="absolute inset-x-px top-0 h-[var(--level,0px)] shadow-[0_0_10px_var(--stream)] transition-[height] duration-300 ease-out motion-safe:animate-stream motion-reduce:transition-none
          bg-[repeating-linear-gradient(180deg,transparent_0_16px,rgb(255_255_255/0.45)_16px_18px,transparent_18px_40px),linear-gradient(180deg,color-mix(in_srgb,var(--stream)_15%,transparent),color-mix(in_srgb,var(--stream)_70%,transparent)_45%,var(--stream))]"
      />
      {/* Soft glow at the leading edge */}
      <span className="absolute left-1/2 top-[var(--level,0px)] size-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,var(--stream)_0%,color-mix(in_srgb,var(--stream)_35%,transparent)_35%,transparent_70%)] transition-[top] duration-300 ease-out motion-reduce:transition-none" />

      {/* Diamond nodes, one per project */}
      {nodes.map((y) => (
        <span
          key={y}
          data-y={y}
          data-on="false"
          style={{ top: y }}
          className="absolute left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-solid border-[var(--hairline-gold)] bg-[var(--bg)] transition-[background-color,border-color,box-shadow] duration-500
            data-[on=true]:border-[var(--stream)] data-[on=true]:bg-[var(--stream)] data-[on=true]:shadow-[0_0_10px_2px_var(--stream)]"
        />
      ))}
    </div>
  );
}
