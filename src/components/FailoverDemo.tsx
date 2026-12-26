"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Failover } from "@/types/content";
import { cx } from "@/lib/todo";
import { Drawing, type DrawingState } from "./Architecture";
import { Icon } from "./Icon";
import { Live } from "./Live";
import arch from "./Architecture.module.css";
import s from "./FailoverDemo.module.css";

type Phase = "normal" | "running" | "done";
const STEP_MS = 1100;
/** Keeps region codes such as us-east-1 on one line: a word joiner after each hyphen. */
const whole = (text: string) => text.replace(/\b[a-z]{2}-[a-z]+-\d\b/g, (code) => code.replaceAll("-", "-\u2060"));

/** The two-region architecture with a button that takes the first region down and plays the recovery, step by step. */
export function FailoverDemo({ spec }: { spec: Failover }) {
  const [phase, setPhase] = useState<Phase>("normal");
  const [done, setDone] = useState(0);
  const timers = useRef<number[]>([]);
  const { steps } = spec.arch;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = () => {
    setPhase("running");
    setDone(0);
    steps.forEach((_, i) => {
      timers.current.push(window.setTimeout(() => setDone(i + 1), STEP_MS * (i + 1)));
    });
    timers.current.push(window.setTimeout(() => setPhase("done"), STEP_MS * steps.length + 200));
  };

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPhase("normal");
    setDone(0);
  };

  const down = phase !== "normal";
  const moved = done >= spec.trafficAfterStep;
  const state = useMemo<DrawingState>(() => {
    const { primary, recovery } = spec;
    return {
      done,
      off: new Set(down ? primary.nodes : []),
      dry: new Set([...(down ? primary.pipes : []), ...(moved ? [] : recovery.pipes), ...(down ? [] : ["trigger"])]),
      titles: { ...(down && { [primary.zone]: primary.down }), ...(moved && { [recovery.zone]: recovery.serving }) },
      serving: { [primary.zone]: !down, [recovery.zone]: moved },
    };
  }, [spec, done, down, moved]);

  return (
    <Live className={arch.dg}>
      <figcaption className="sr-only">{spec.arch.description}</figcaption>

      <div className={s.bar} data-phase={phase}>
        <p className={s.state} aria-live="polite">
          <span className={s.dot} aria-hidden="true" />
          {spec.messages[phase]}
        </p>
        <button
          type="button"
          className={phase === "done" ? "btn btn-ghost" : "btn btn-primary"}
          onClick={phase === "done" ? reset : run}
          disabled={phase === "running"}
        >
          <Icon name={phase === "done" ? "refresh" : "power"} size={16} />
          {phase === "done" ? "Reset" : phase === "running" ? "Failing over" : "Simulate failover"}
        </button>
      </div>

      <div className={cx(arch.plan, s.stage)} data-idle={phase !== "running"}>
        <Drawing arch={spec.arch} shape="wide" state={state} />
        <Drawing arch={spec.arch} shape="tall" state={state} />
        <ol className={arch.steps}>
          {steps.map((step, i) => <li key={step} data-done={i < done}>{whole(step)}</li>)}
        </ol>
      </div>
      <p className={s.note}>{whole(spec.note)}</p>
    </Live>
  );
}
