"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import s from "./Odometer.module.css";

type Phase = "rest" | "armed" | "run";

/**
 * A mechanical counter. Below the fold it waits at zero and rolls up to its value
 * when scrolled into view. Shows the value straight away if it starts on screen,
 * before JavaScript loads, or with reduced motion.
 */
export function Odometer({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>("rest");

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let first = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (first) {
          first = false;
          if (!entry.isIntersecting) setPhase("armed");
          else io.disconnect();
          return;
        }
        if (entry.isIntersecting) {
          setPhase((p) => (p === "armed" ? "run" : p));
          io.disconnect();
        }
      },
      { threshold: 0.8 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} className={s.odo} data-phase={phase}>
      <span className="sr-only">{value}</span>
      {value.split("").map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} className={s.window} aria-hidden="true">
            <span className={s.strip} style={{ "--d": Number(ch), "--i": i } as CSSProperties}>
              {"0123456789".split("").map((n) => <span key={n}>{n}</span>)}
            </span>
          </span>
        ) : (
          <span key={i} className={s.sep} aria-hidden="true">{ch}</span>
        ),
      )}
    </span>
  );
}
