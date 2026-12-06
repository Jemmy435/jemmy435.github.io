"use client";

import { useEffect, useRef, useState } from "react";
import type { FailoverSpec, Region } from "@/types/content";
import { Node, Pipe } from "./Diagram";
import { Icon } from "./Icon";
import s from "./FailoverDemo.module.css";

type Phase = "normal" | "running" | "done";
const STEP_MS = 850;

function RegionBox({
  region, state, badge, stepsDone,
}: { region: Region; state: "serving" | "standby" | "down"; badge: string; stepsDone: number }) {
  return (
    <section className={s.region} data-state={state} aria-label={`${region.code}, ${region.role}`}>
      <p className={s.rl}>
        <b>{region.code}</b>
        {region.role}
        <em className={s.badge}>{badge}</em>
      </p>
      <ul className={s.items}>
        {region.items.map((item) => {
          const changed = !!item.after && stepsDone >= item.after.step;
          return (
            <li key={item.name} data-changed={changed}>
              <b>{item.name}</b>
              <span>{changed ? item.after!.note : item.note}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function FailoverDemo({ spec }: { spec: FailoverSpec }) {
  const [phase, setPhase] = useState<Phase>("normal");
  const [done, setDone] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = () => {
    setPhase("running");
    setDone(0);
    spec.steps.forEach((_, i) => {
      timers.current.push(window.setTimeout(() => setDone(i + 1), STEP_MS * (i + 1)));
    });
    timers.current.push(window.setTimeout(() => setPhase("done"), STEP_MS * spec.steps.length + 200));
  };

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPhase("normal");
    setDone(0);
  };

  const failedOver = phase !== "normal";
  const trafficMoved = done >= spec.trafficAfterStep;
  const message = phase === "normal" ? spec.messages.normal : phase === "running" ? spec.messages.running : spec.messages.done;

  return (
    <figure className={s.fx} data-phase={phase} data-traffic={trafficMoved ? "recovery" : "primary"}>
      <figcaption className="sr-only">{spec.description}</figcaption>

      <div className={s.bar}>
        <p className={s.state} aria-live="polite">
          <span className={s.dot} aria-hidden="true" />
          {message}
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

      <div className={s.edge}>
        {spec.edge.map((n, i) => (
          <div key={n.title} className={s.edgeItem}>
            {i > 0 && <Pipe />}
            <Node node={n} />
          </div>
        ))}
      </div>

      <div className={s.route} aria-hidden="true">
        <span className={s.track} />
        <i className={s.flowDot} />
        <span className={s.routeLabel}>traffic</span>
      </div>

      <div className={s.regions}>
        <RegionBox
          region={spec.primary}
          state={failedOver ? "down" : "serving"}
          badge={failedOver ? "Down" : "Serving traffic"}
          stepsDone={done}
        />
        <div className={s.link} data-flowing={!failedOver} aria-hidden="true">
          <span>{spec.link}</span>
          <Pipe />
        </div>
        <RegionBox
          region={spec.recovery}
          state={trafficMoved ? "serving" : "standby"}
          badge={trafficMoved ? "Serving traffic" : "Standby"}
          stepsDone={done}
        />
      </div>

      <div className={s.row}>
        <p className={s.label}>Failover</p>
        <div>
          <ol className={s.steps}>
            {spec.steps.map((step, i) => (
              <li key={step} data-done={i < done}>{step}</li>
            ))}
          </ol>
          <p className={s.note}>{spec.stepsNote}</p>
        </div>
      </div>
      <div className={s.row}>
        <p className={s.label}>Around it</p>
        <ul className={s.chips}>
          {spec.around.map((a) => <li key={a}>{a}</li>)}
        </ul>
      </div>
    </figure>
  );
}
