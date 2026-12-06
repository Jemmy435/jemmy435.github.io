"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { security } from "@/content/security";
import { profile } from "@/content/profile";
import { Diagram } from "./Diagram";
import { T } from "./Text";
import { SectionHeading } from "./SectionHeading";
import s from "./SecurityProgram.module.css";

const LETTERS = "ABCDEFGH";

/** The four security areas printed as sections of a newspaper. */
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

          <div className={s.sections} role="tablist" aria-label="Security procedures" onKeyDown={onKey}>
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
                <p className={s.stamp} data-tone={a.status.tone}><T v={a.status.label} /></p>
              </div>

              <Diagram diagram={a.diagram} variant="print" figure={`Fig. ${i + 1}.`} />

              <div className={s.body}>
              <div className={s.columns}>
                {a.points.map((pt) => (
                  <p key={pt.title}><b>{pt.title}.</b> {pt.text}</p>
                ))}
              </div>

              <aside className={s.notices} aria-label="ISO 27001 Annex A controls">
                <p className={s.noticesHead}>Notices: ISO 27001 Annex A</p>
                <ul>
                  {a.annex.controls.map((c) => (
                    <li key={c.id}><b>{c.id}</b><span className={s.leader} aria-hidden="true" />{c.name}</li>
                  ))}
                </ul>
                {a.annex.more > 0 && <p className={s.more}>and {a.annex.more} more controls in the full procedure</p>}
              </aside>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
