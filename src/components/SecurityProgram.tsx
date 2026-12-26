"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { security } from "@/content/security";
import { profile } from "@/content/profile";
import { Architecture } from "./Architecture";
import { T } from "./Text";
import { gearPath } from "@/lib/gear";
import { SectionHeading } from "./SectionHeading";
import s from "./SecurityProgram.module.css";

const LETTERS = "ABCDEFGH";

/* The paper's crest: a water drop and a four-point star in a toothed ring, between two laurel sprigs. */
const RING = gearPath(18, 19, 17.2);
const LAUREL = (() => {
  const leaves: Array<{ x: number; y: number; a: number }> = [];
  for (let i = 0; i < 5; i++) {
    const t = 0.15 + i * 0.19;
    // Along the curve from (-21, 15) through (-31, 3) to (-25, -12)
    const x = (1 - t) ** 2 * -21 + 2 * (1 - t) * t * -31 + t * t * -25;
    const y = (1 - t) ** 2 * 15 + 2 * (1 - t) * t * 3 + t * t * -12;
    leaves.push({ x: +x.toFixed(1), y: +y.toFixed(1), a: -60 + i * 22 });
  }
  return leaves;
})();

function Crest({ className }: { className?: string }) {
  const sprig = (
    <g fill="currentColor">
      <path d="M-21 15 Q-31 3 -25 -12" fill="none" stroke="currentColor" strokeWidth="1" />
      {LAUREL.map((l) => <ellipse key={l.a} cx={l.x} cy={l.y} rx="3.6" ry="1.5" transform={`rotate(${l.a} ${l.x} ${l.y})`} />)}
    </g>
  );
  return (
    <svg viewBox="-34 -24 68 48" className={className} aria-hidden="true" focusable="false">
      {sprig}
      <g transform="scale(-1 1)">{sprig}</g>
      <path d={RING} fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
      <circle r="13.6" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <path d="M0 -7.5 C3.6 -2.6 5.6 0.6 5.6 3.4 A5.6 5.6 0 0 1 -5.6 3.4 C-5.6 0.6 -3.6 -2.6 0 -7.5 Z" fill="currentColor" />
      <path d="M-2.6 2.4 Q-2.8 5 -0.6 6.1" fill="none" stroke="var(--paper)" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M0 -13 L0.9 -10.9 L3 -10 L0.9 -9.1 L0 -7 L-0.9 -9.1 L-3 -10 L-0.9 -10.9 Z" fill="currentColor" transform="translate(0 0.4) scale(0.8)" />
    </svg>
  );
}

/** The security areas printed as sections of a newspaper. */
export function SecurityProgram() {
  const { areas, gazette, facts } = security;
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const ears = facts.slice(0, 2);
  const extra = facts.slice(2);

  const select = (i: number) => {
    setActive(i);
    tabs.current[i]?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = areas.length - 1;
    const map: Record<string, number> = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next);
  };

  return (
    <section className="section" id={security.id} aria-labelledby="security-h">
      <div className="wrap">
        <SectionHeading head={security} titleId="security-h" />

        <div className={s.paper}>
          <header className={s.masthead}>
            {ears[0] && (
              <p className={s.ear}><b>{ears[0].value}</b>{ears[0].label}</p>
            )}
            <div className={s.nameplate}>
              <p className={s.crestRow}>
                <span>Est.</span>
                <Crest className={s.crest} />
                <span>{gazette.established}</span>
              </p>
              <p className={s.title}>{gazette.masthead}</p>
              <p className={s.motto}>{gazette.motto}</p>
            </div>
            {ears[1] && (
              <p className={s.ear}><b>{ears[1].value}</b>{ears[1].label}</p>
            )}
          </header>

          <p className={s.dateline}>
            <span>{gazette.issue}</span>
            <span>{gazette.place}</span>
            <span>{gazette.edition}</span>
            {extra.map((f) => <span key={f.label}>{f.value} {f.label}</span>)}
          </p>

          <div className={s.sections} role="tablist" aria-label="Security work" onKeyDown={onKey}>
            {areas.map((a, i) => (
              <button
                key={a.id}
                ref={(el) => { tabs.current[i] = el; }}
                className={s.tab}
                type="button"
                role="tab"
                id={`tab-${a.id}`}
                aria-controls={`panel-${a.id}`}
                aria-selected={i === active}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
              >
                <span className={s.letter} aria-hidden="true">{LETTERS[i]}</span>
                {a.tab.short ? (
                  <>
                    <span className={s.long}>{a.tab.label}</span>
                    <span className={s.short}>{a.tab.short}</span>
                  </>
                ) : (
                  a.tab.label
                )}
              </button>
            ))}
          </div>

          {areas.map((a, i) => (
            <article
              key={a.id}
              className={s.page}
              role="tabpanel"
              id={`panel-${a.id}`}
              aria-labelledby={`tab-${a.id}`}
              tabIndex={0}
              hidden={i !== active}
            >
              <div className={s.top}>
                <div className={s.heads}>
                  <p className={s.kicker}>Section {LETTERS[i]}: {a.tab.label}</p>
                  <h3 className={s.headline}>{a.title}</h3>
                  <p className={s.deck}>{a.lead}</p>
                  <p className={s.byline}>By <T v={profile.name} /></p>
                </div>
                <p className={s.stamp}>{a.made}</p>
              </div>

              <Architecture arch={a.diagram} variant="print" figure={`Fig. ${i + 1}.`} />

              <div className={s.body}>
              <div className={s.columns}>
                {a.points.map((pt) => (
                  <p key={pt.title}><b>{pt.title}.</b> {pt.text}</p>
                ))}
                {a.link && <p className={s.continued}>Continued: <a href={a.link.href}>{a.link.label}</a></p>}
              </div>

              <aside className={s.notices} aria-label="ISO 27001 Annex A controls">
                <p className={s.noticesHead}>Notices: ISO 27001 Annex A</p>
                <ul>
                  {a.annex.controls.map((c) => (
                    <li key={c.id}><b>{c.id}</b><span className={s.leader} aria-hidden="true" />{c.name}</li>
                  ))}
                </ul>
                {a.annex.also && <p className={s.more}>and {a.annex.also.length} more controls {a.annex.where ?? "in the full procedure"}</p>}
              </aside>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
