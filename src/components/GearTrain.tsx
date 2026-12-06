import type { CSSProperties } from "react";
import { gearPath, meshPhaseFor, spokesPath } from "@/lib/gear";
import s from "./GearTrain.module.css";

/** Tooth size shared by all three gears, so they mesh. */
const M = 14;

interface Wheel { n: number; cx: number; cy: number; phase: number; spokes: number; dur: number; dir: 1 | -1 }

function place(n: number, from: { cx: number; cy: number; n: number }, theta: number) {
  const dist = ((from.n + n) * M) / 2;
  const a = (theta * Math.PI) / 180;
  return { cx: Math.round(from.cx + dist * Math.sin(a)), cy: Math.round(from.cy - dist * Math.cos(a)) };
}

/* A large drive wheel at the top right, with two smaller wheels stepping down and to the left */
const BIG: Wheel = { n: 24, cx: 520, cy: 200, phase: 0, spokes: 6, dur: 200, dir: 1 };
const MID: Wheel = { n: 16, ...place(16, BIG, 240), phase: meshPhaseFor(24, 0, 16, 240), spokes: 5, dur: (200 * 16) / 24, dir: -1 };
const SMALL: Wheel = { n: 10, ...place(10, MID, 200), phase: meshPhaseFor(16, MID.phase, 10, 200), spokes: 4, dur: (MID.dur * 10) / 16, dir: 1 };

function WheelSvg({ w }: { w: Wheel }) {
  const r = (w.n * M) / 2;
  const ro = r + M * 0.9;
  const ri = r - M * 1.1;
  const box = Math.ceil(ro + 4);
  const style = {
    left: w.cx - box,
    top: w.cy - box,
    width: box * 2,
    height: box * 2,
    rotate: `${w.phase}deg`,
    "--dur": `${w.dur}s`,
  } as CSSProperties;
  return (
    <svg className={`${s.wheel} ${w.dir > 0 ? s.cw : s.ccw}`} style={style} viewBox={`${-box} ${-box} ${box * 2} ${box * 2}`} focusable="false">
      <path d={gearPath(w.n, ro, ri)} />
      <circle r={ri - 12} />
      <circle r={ri - 16} strokeDasharray="2 5" />
      <circle r={r * 0.3} />
      <circle r={r * 0.16} />
      <path d={spokesPath(w.spokes, r * 0.3, ri - 16)} />
      <path d={spokesPath(w.spokes, r * 0.3, ri - 16, Math.PI / w.spokes)} strokeDasharray="1 6" />
    </svg>
  );
}

/** Hairline clockwork behind the Selected work heading: three meshed wheels turning slowly. */
export function GearTrain({ className }: { className?: string }) {
  return (
    <div className={`${s.train} ${className ?? ""}`} aria-hidden="true">
      {[BIG, MID, SMALL].map((w) => <WheelSvg key={w.n} w={w} />)}
    </div>
  );
}
