import type { Milestone, Project } from "@/types/content";
import { cx, plain } from "@/lib/todo";
import { Architecture } from "./Architecture";
import { FailoverDemo } from "./FailoverDemo";
import { Gauge } from "./Gauge";
import { Icon } from "./Icon";
import { Odometer } from "./Odometer";
import { T } from "./Text";
import s from "./ProjectCard.module.css";

function Milestones({ items }: { items: Milestone[] }) {
  const done = items.filter((m) => m.done).length;
  return (
    <div className={s.milestones}>
      <ul>
        {items.map((m) => (
          <li key={m.label} data-done={m.done}>
            <span className={s.tick} aria-hidden="true">{m.done && <Icon name="check" size={12} />}</span>
            {m.label}
            {m.done && <span className="sr-only"> (done)</span>}
          </li>
        ))}
      </ul>
      <Gauge value={done} max={items.length} label="milestones done" />
    </div>
  );
}

export function ProjectCard({ project: p }: { project: Project }) {
  const head = (
    <>
      <div className={s.top}>
        <span className="tag pill">{p.tag}</span>
        <span className="status" data-tone={p.status.tone}><T v={p.status.label} /></span>
      </div>
      <h3 className={s.title}>{p.title}</h3>
      <p className={s.lead}>{p.lead}</p>
    </>
  );

  const foot = (
    <div className={s.foot}>
      <ul className="chips" aria-label="Tools used">
        {p.stack.map((t) => <li key={plain(t)}><T v={t} /></li>)}
      </ul>
      {p.link && (
        <a className={s.link} href={plain(p.link.href)}>
          {p.link.label}
        </a>
      )}
    </div>
  );

  if (p.layout === "wide") {
    return (
      <article className={cx("panel", s.card, s.wide)} id={p.id}>
        <div className={s.wideMain}>{head}</div>
        {p.milestones && <Milestones items={p.milestones} />}
        {foot}
      </article>
    );
  }

  return (
    <article className={cx("panel", s.card)} id={p.id}>
      {head}
      {p.facts && (
        <dl className="facts">
          {p.facts.map((f) => (
            <div key={f.label}><dt>{f.label}</dt><dd><Odometer value={f.value} /></dd></div>
          ))}
        </dl>
      )}
      {p.diagram && <Architecture arch={p.diagram} />}
      {p.failover && <FailoverDemo spec={p.failover} />}
      {p.points && (
        <div className={s.points}>
          {p.pointsTitle && <p className="how-title">{p.pointsTitle}</p>}
          <ul className="points">
            {p.points.map((pt) => (
              <li key={pt.title}>
                <span className="ic"><Icon name={pt.icon} /></span>
                <div><strong>{pt.title}</strong><p>{pt.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {p.result && (
        <p className={s.result}>
          <Icon name="check" size={16} />
          <T v={p.result} />
        </p>
      )}
      {foot}
    </article>
  );
}
