"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { RATIO, meshOffset, meshPhase } from "@/lib/gear";
import { Gear } from "./Gear";
import s from "./ScrollConduit.module.css";

/** The pinion sits down and to the left of each drive gear, out in the margin. */
const THETA = 225;
const PIN = meshOffset(THETA);
const GEARING = { "--phase": meshPhase(THETA), "--ratio": RATIO } as CSSProperties;

/**
 * A brass conduit down the left margin of the page, from "Selected work" to
 * the contact section. Water fills it as you read (the same blue in both themes),
 * and at every section title a pair of gears turns with the scroll position and
 * pulses as the water reaches it. Decorative and wide screens only.
 */
export function ScrollConduit() {
  const root = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<number[]>([]);

  useEffect(() => {
    const el = root.current;
    const main = el?.parentElement;
    if (!el || !main) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let height = 0;

    const update = () => {
      frame = 0;
      // At the very bottom of the page the conduit is full, even if the last title sits low on screen
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const level = atEnd ? height : Math.max(0, Math.min(height, innerHeight * 0.55 - el.getBoundingClientRect().top));
      el.style.setProperty("--level", `${level.toFixed(0)}px`);
      if (!still) el.style.setProperty("--turn", (scrollY * 0.3).toFixed(1));
      el.querySelectorAll<HTMLElement>("[data-y]").forEach((m) => {
        m.dataset.on = String(level >= Number(m.dataset.y) - 1);
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    // One mark per section title after the hero
    const measure = () => {
      const top0 = main.getBoundingClientRect().top;
      const ys = Array.from(main.children)
        .filter((c): c is HTMLElement => c !== el && c instanceof HTMLElement)
        .slice(1)
        .map((sec) => {
          const box = (sec.querySelector("h2") ?? sec).getBoundingClientRect();
          return Math.round(box.top - top0 + box.height / 2);
        });
      if (ys.length < 2) return;
      const first = ys[0] as number;
      height = (ys[ys.length - 1] as number) - first;
      el.style.top = `${first}px`;
      el.style.height = `${height}px`;
      setMarks((prev) => {
        const next = ys.map((y) => y - first);
        return prev.length === next.length && prev.every((v, i) => v === next[i]) ? prev : next;
      });
      schedule();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(main);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      ro.disconnect();
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  // New marks need their lit state straight away
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const level = parseFloat(el.style.getPropertyValue("--level")) || 0;
    el.querySelectorAll<HTMLElement>("[data-y]").forEach((m) => {
      m.dataset.on = String(level >= Number(m.dataset.y) - 1);
    });
  }, [marks]);

  return (
    <div ref={root} className={s.conduit} aria-hidden="true">
      <span className={s.pipe} />
      <span className={s.flow} />
      <span className={s.head} />
      {marks.map((y, i) => (
        <span key={i} className={s.mark} data-y={y} data-on="false" style={{ top: y } as CSSProperties}>
          <svg viewBox="-40 -40 80 80" focusable="false">
            <circle r="21" className={s.pulse} />
            <g transform={`translate(${PIN.x} ${PIN.y})`} style={GEARING}>
              <g className={s.idlePinion}>
                <Gear kind="pinion" className={s.pinion} />
              </g>
            </g>
            <g className={s.idleDrive}>
              <Gear kind="drive" className={s.drive} />
            </g>
          </svg>
        </span>
      ))}
    </div>
  );
}
