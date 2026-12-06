import { Fragment, type CSSProperties } from "react";
import type { Diagram as DiagramSpec, DiagramNode, DiagramRow, FlowItem, NodeGroup } from "@/types/content";
import { cx } from "@/lib/todo";
import { Icon } from "./Icon";
import s from "./Diagram.module.css";

const isGroup = (item: FlowItem): item is NodeGroup => "nodes" in item;

/** A brass pipe; the delay staggers the water so it reads left to right. */
export function Pipe({ delay = 0 }: { delay?: number }) {
  return (
    <span className="pipe" style={{ "--d": `${delay}s` } as CSSProperties} aria-hidden="true">
      <i />
    </span>
  );
}

export function Node({ node }: { node: DiagramNode }) {
  return (
    <div className={cx("node", node.variant && s[node.variant])}>
      <strong>{node.title}</strong>
      {node.meta && (
        <em className={s.meta}>
          <Icon name={node.meta.icon} size={13} />
          {node.meta.text}
        </em>
      )}
      {node.text && <span>{node.text}</span>}
      {node.steps && (
        <ol className={s.jobSteps}>
          {node.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      )}
      {node.stack && (
        <div className={s.stack}>
          {node.stack.map((line) => (
            <span key={line.name} className={line.accent ? s.accent : undefined}>
              <b>{line.name}</b>
              {line.note && <em>{line.note}</em>}
            </span>
          ))}
        </div>
      )}
      {node.outcomes && (
        <div className={s.outcomes}>
          {node.outcomes.map((o) => (
            <span key={o.text} data-ok={o.ok}>{o.text}</span>
          ))}
        </div>
      )}
      {node.variant === "result" && (
        <div className={s.miniSig} aria-hidden="true">
          <span className={s.msName} /><span className={s.msTitle} /><span className={s.msRule} />
          <span className={s.msLine} /><span className={`${s.msLine} ${s.short}`} />
          <span className={s.msBanner} />
        </div>
      )}
      {node.pill && (
        <em className={s.pill} data-tone={node.pill.tone}>
          {node.pill.tone === "private" && <Icon name="lock" size={12} />}
          {node.pill.label}
        </em>
      )}
    </div>
  );
}

function Group({ group }: { group: NodeGroup }) {
  return (
    <div className={s.group}>
      {group.caption && <p className={s.caption}>{group.caption}</p>}
      {group.nodes.map((n) => <Node key={n.title} node={n} />)}
    </div>
  );
}

function Row({ row }: { row: DiagramRow }) {
  return (
    <div className={s.row}>
      <p className={s.label}>{row.label}</p>
      {row.kind === "flow" && (
        <div>
          <div className={s.flow}>
            {row.items.map((item, i) => (
              <Fragment key={i}>
                {i > 0 && <Pipe delay={(i - 1) * 0.55} />}
                {isGroup(item) ? <Group group={item} /> : <Node node={item} />}
              </Fragment>
            ))}
          </div>
          {row.note && <p className={s.note}>{row.note}</p>}
        </div>
      )}
      {row.kind === "steps" && (
        <div>
          <ol className={s.steps}>
            {row.items.map((item) => <li key={item}>{item}</li>)}
          </ol>
          {row.note && <p className={s.note}>{row.note}</p>}
        </div>
      )}
      {row.kind === "chips" && (
        <ul className={s.chips}>
          {row.items.map((item) => <li key={item}>{item}</li>)}
        </ul>
      )}
    </div>
  );
}

interface DiagramProps {
  diagram: DiagramSpec;
  /** "print" draws it as a newspaper plate. */
  variant?: "panel" | "print";
  /** Shown under the drawing, e.g. "Fig. 1." Without it the description is for screen readers only. */
  figure?: string;
}

export function Diagram({ diagram, variant = "panel", figure }: DiagramProps) {
  return (
    <figure className={s.dg} data-variant={variant}>
      {figure ? (
        <figcaption className={s.caption}>
          <b>{figure}</b> {diagram.description}
        </figcaption>
      ) : (
        <figcaption className="sr-only">{diagram.description}</figcaption>
      )}
      {diagram.rows.map((row) => <Row key={row.label} row={row} />)}
    </figure>
  );
}
