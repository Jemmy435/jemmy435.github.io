"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { LogLine } from "@/types/content";
import { pipeline } from "@/content/pipeline";
import { meshOffset, meshPhase } from "@/lib/gear";
import { Gear } from "./Gear";
import { Icon } from "./Icon";
import s from "./PipelineDemo.module.css";

type StageState = "idle" | "running" | "passed";
type RunState = "idle" | "running" | "passed";
interface Printed { id: number; line: LogLine }

const BEFORE = 260;
const PER_LINE = 330;
const AFTER = 420;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const sha = () => Math.random().toString(16).slice(2, 9);

/** Each stage is a drive gear with a pinion meshed at its upper right, over the pipe to the next stage. */
const THETA = 60;
const PIN = meshOffset(THETA);
const GEARING = { "--phase": meshPhase(THETA) } as CSSProperties;
/** Ticks on the pressure gauge, every 30° across the top half. */
const GAUGE_TICKS = Array.from({ length: 7 }, (_, i) => {
  const a = Math.PI + (i / 6) * Math.PI;
  const r = (v: number) => +v.toFixed(2);
  return { x1: r(22 * Math.cos(a)), y1: r(22 * Math.sin(a)), x2: r(26 * Math.cos(a)), y2: r(26 * Math.sin(a)) };
});

export function PipelineDemo() {
  const { stages } = pipeline;
  const [states, setStates] = useState<StageState[]>(() => stages.map(() => "idle"));
  const [run, setRun] = useState<RunState>("idle");
  const [lines, setLines] = useState<Printed[]>([]);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const alive = useRef(true);
  const log = useRef<HTMLPreElement>(null);
  const counter = useRef(0);

  useEffect(() => () => { alive.current = false; }, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [lines]);

  const start = async () => {
    if (run === "running") return;
    const id = sha();
    const t0 = performance.now();
    setRun("running");
    setLines([]);
    setElapsed(null);
    setStates(stages.map(() => "idle"));

    for (let i = 0; i < stages.length; i++) {
      if (!alive.current) return;
      setStates((st) => st.map((v, j) => (j === i ? "running" : v)));
      await sleep(BEFORE);
      for (const line of stages[i]!.log) {
        const filled = line.map((p) => ({ ...p, text: p.text.replace("{sha}", id) }));
        setLines((ls) => [...ls, { id: counter.current++, line: filled }]);
        await sleep(PER_LINE);
      }
      await sleep(AFTER);
      setStates((st) => st.map((v, j) => (j === i ? "passed" : v)));
    }
    setElapsed((performance.now() - t0) / 1000);
    setRun("passed");
  };

  const label = run === "running" ? "Running" : run === "passed" ? "Run again" : "Run pipeline";
  const done = states.filter((v) => v === "passed").length;
  const pressure = (done + (states.includes("running") ? 0.5 : 0)) / stages.length;

  return (
    <div className={s.console} role="region" aria-labelledby="console-h">
      <div className={s.head}>
        <div>
          <h2 id="console-h" className={s.title}>{pipeline.title}</h2>
          <p className={s.sub}>{pipeline.intro}</p>
        </div>
        <div className={s.controls}>
          {/* Pressure gauge: the needle climbs as stages pass */}
          <div className={s.pressure} data-run={run} aria-hidden="true">
            <svg viewBox="-30 -30 60 34" focusable="false">
              <path d="M-26 0 A26 26 0 0 1 26 0" className={s.track} />
              <path d="M-26 0 A26 26 0 0 1 26 0" className={s.level} pathLength={100} style={{ strokeDashoffset: 100 - pressure * 100 }} />
              {GAUGE_TICKS.map((tk, k) => <line key={k} {...tk} className={s.gtick} />)}
              <line x1="0" y1="0" x2="0" y2="-21" className={s.needle} style={{ transform: `rotate(${-90 + pressure * 180}deg)` }} />
              <circle r="3" className={s.pivot} />
            </svg>
            <span className={s.reading}>{done}/{stages.length}</span>
          </div>
          <button type="button" className="btn btn-primary" onClick={start} disabled={run === "running"}>
            {run === "running" ? <span className={s.spin} aria-hidden="true" /> : <Icon name={run === "passed" ? "refresh" : "play"} size={16} />}
            {label}
          </button>
        </div>
      </div>

      <ol className={s.flow} data-run={run}>
        {stages.map((st, i) => {
          const dur = BEFORE + st.log.length * PER_LINE + AFTER;
          return (
            <li
              key={st.name}
              className={s.step}
              data-state={states[i]}
              style={{ "--dur": `${dur}ms` } as CSSProperties}
              tabIndex={0}
              aria-describedby={`tip-${i}`}
            >
              <span className={s.gauge}>
                <svg className={s.gears} viewBox="-34 -34 68 68" aria-hidden="true" focusable="false">
                  <g transform="scale(1.6)">
                    <g transform={`translate(${PIN.x} ${PIN.y})`} style={GEARING} className={s.pinWrap}>
                      <Gear kind="pinion" className={s.pinion} />
                    </g>
                    <Gear kind="drive" className={s.drive} face />
                  </g>
                </svg>
                <span className={s.icon}><Icon name={st.icon} size={20} /></span>
              </span>
              <span className={s.name}>{st.name}</span>
              <span className={s.tool}>{st.tool}</span>
              <span className={s.tip} role="tooltip" id={`tip-${i}`}>{st.tip}</span>
              {i < stages.length - 1 && <span className={s.seg} aria-hidden="true"><i /></span>}
            </li>
          );
        })}
      </ol>

      <div className={s.term}>
        <div className={s.termBar}>
          <span className={s.file}>deploy.log</span>
          <span className={s.termStatus} data-state={run}>
            {run === "passed" && elapsed !== null ? `passed in ${elapsed.toFixed(1)}s` : run}
          </span>
        </div>
        <pre className={s.termBody} ref={log} role="log" aria-live="polite" aria-label="Pipeline log">
          {lines.length === 0 ? (
            <span className={s.dim}>{pipeline.idle}</span>
          ) : (
            lines.map(({ id, line }) => (
              <span key={id} className={s.ln}>
                {line.map((part, k) => (
                  <span key={k} className={part.tone ? s[part.tone] : undefined}>{part.text}</span>
                ))}
              </span>
            ))
          )}
        </pre>
      </div>
    </div>
  );
}
