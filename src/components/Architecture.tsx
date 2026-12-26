import type { Arch, ArchNode, ArchZone, Box, Side } from "@/types/content";
import { SIZES, layoutNode, pipe, route, type PlacedNode, type Shape } from "@/lib/arch";
import { group, mark, picture, type LogoName } from "@/lib/logos";
import { cx } from "@/lib/todo";
import { Gear } from "./Gear";
import { Live } from "./Live";
import s from "./Architecture.module.css";

/** A service's official logo, centred on x and y. */
export function Logo({ name, x, y, size }: { name: LogoName; x: number; y: number; size: number }) {
  const box = { x: x - size / 2, y: y - size / 2, width: size, height: size };
  const several = group(name);
  if (several) {
    // Two sit side by side, four make a square
    const d = size * 0.31;
    const row = (i: number) => (several.length === 2 ? 0 : i > 1 ? d : -d);
    return <>{several.map((one, i) => <Logo key={one} name={one} x={x + (i % 2 ? d : -d)} y={y + row(i)} size={size * 0.55} />)}</>;
  }
  const m = mark(name);
  if (m) {
    return (
      <svg {...box} viewBox={`0 0 ${m.box} ${m.box}`} className={s.mark}>
        <path d={m.path} fillRule="evenodd" />
      </svg>
    );
  }
  const p = picture(name);
  if (!p) return null;
  return (
    <>
      <image href={p.src} {...box} className={p.dark && s.day} />
      {p.dark && <image href={p.dark} {...box} className={s.night} />}
    </>
  );
}

function Lines({ n, shape }: { n: PlacedNode; shape: Shape }) {
  const z = SIZES[shape];
  return (
    <text x={n.tx} y={n.first} textAnchor={n.anchor}>
      {n.name.map((line, i) => <tspan key={line} x={n.tx} dy={i ? z.name : 0}>{line}</tspan>)}
      {n.note.map((line, i) => <tspan key={line} x={n.tx} dy={i ? z.note : z.note + 1.5} className={s.note}>{line}</tspan>)}
    </text>
  );
}

function Zone({ zone, box, title, serving }: { zone: ArchZone; box: Box; title: string; serving?: boolean }) {
  const [x, y, w, h] = box;
  const corner: string = box[4] ?? "top left";
  const right = corner.endsWith("right");
  const middle = corner === "top";
  const line = corner.startsWith("bottom") ? y + h - 11 : y + 21.5;
  // A centred title goes without the logo: its width isn't known when the page is built
  const logo = middle ? undefined : zone.logo;
  const inset = logo ? 33 : 12;
  return (
    <g data-serving={serving}>
      <rect x={x} y={y} width={w} height={h} rx="5" />
      {logo && <Logo name={logo} x={right ? x + w - 19 : x + 19} y={line - 4.5} size={16} />}
      <text x={middle ? x + w / 2 : right ? x + w - inset : x + inset} y={line} textAnchor={middle ? "middle" : right ? "end" : "start"}>{title}</text>
    </g>
  );
}

/** Where a pipe's label goes, seen from its mark. */
function labelAt(side: Side, numbered: boolean) {
  const away = numbered ? 15 : 9;
  if (side === "above") return { y: -away, textAnchor: "middle" } as const;
  if (side === "below") return { y: away + 10, textAnchor: "middle" } as const;
  if (side === "left") return { x: -away, y: 4, textAnchor: "end" } as const;
  return { x: away, y: 4, textAnchor: "start" } as const;
}

/** What changes in a drawing while a failover runs. */
export interface DrawingState {
  /** Steps done so far. */
  done: number;
  /** Services that are down. */
  off: ReadonlySet<string>;
  /** Pipes nothing runs through. */
  dry: ReadonlySet<string>;
  /** Titles that differ from the written ones. */
  titles: Record<string, string>;
  /** Per region: whether it serves the users now. */
  serving: Record<string, boolean>;
}

const asAfter = (node: ArchNode, done: number): ArchNode => (node.after && done >= node.after.step ? { ...node, ...node.after } : node);

export function Drawing({ arch, shape, state }: { arch: Arch; shape: Shape; state?: DrawingState }) {
  const drawing = arch[shape];
  const z = SIZES[shape];
  const [width, height] = drawing.size;

  const nodes: Record<string, PlacedNode> = {};
  for (const [id, spot] of Object.entries(drawing.nodes)) {
    const node = arch.nodes[id];
    if (!node) throw new Error(`The ${shape} drawing places "${id}", which is not one of its nodes`);
    nodes[id] = layoutNode(state ? asAfter(node, state.done) : node, spot, shape);
  }
  const pipes = Object.entries(drawing.pipes).map(([id, spec]) => {
    const p = arch.pipes[id];
    if (!p) throw new Error(`The ${shape} drawing routes "${id}", which is not one of its pipes`);
    const r = route(spec, nodes, drawing);
    const g = pipe(r.points, r.mark, z.bend);
    return { ...p, ...g, id, side: r.labelSide ?? (g.flat ? "above" : "right"), dry: state?.dry.has(id) || undefined };
  });
  // Dry pipes first, so a shared stretch shows the one with water in it
  const steady = pipes.filter((p) => !p.rare).sort((a, b) => Number(!a.dry) - Number(!b.dry));

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={cx(s.drawing, s[shape])} aria-hidden="true" focusable="false">
      <g className={s.zones}>
        {Object.entries(drawing.zones).map(([id, box]) => {
          const zone = arch.zones[id];
          if (!zone) throw new Error(`The ${shape} drawing places "${id}", which is not one of its zones`);
          return <Zone key={id} zone={zone} box={box} title={state?.titles[id] ?? zone.title} serving={state?.serving[id]} />;
        })}
      </g>

      {/* All walls, then all glass, so pipes that share a stretch join like plumbing */}
      <g className={s.rare}>{pipes.filter((p) => p.rare).map((p) => <path key={p.id} d={p.d} />)}</g>
      <g className={s.walls}>{steady.map((p) => <path key={p.id} d={p.d} data-dry={p.dry} />)}</g>
      <g className={s.glass}>{steady.map((p) => <path key={p.id} d={p.d} data-dry={p.dry} />)}</g>
      <g className={s.flow}>{steady.map((p) => <path key={p.id} d={p.d} data-dry={p.dry} />)}</g>
      <g className={s.fittings}>
        {pipes.map((p) => (
          <g key={p.id} data-dry={p.dry}>
            {!p.rare && <path d="M3 -7V7M6.5 -7V7" transform={`translate(${p.start.join(" ")}) rotate(${p.startAngle})`} />}
            <path d="M0 0L-11 -6.5V6.5Z" className={s.arrow} transform={`translate(${p.tip.join(" ")}) rotate(${p.angle})`} />
          </g>
        ))}
      </g>

      {Object.entries(nodes).map(([id, n]) => {
        const node = arch.nodes[id]!;
        return (
          <g key={id} className={s.node} data-off={state?.off.has(id) || undefined} data-changed={(state && node.after && state.done >= node.after.step) || undefined}>
            {node.core ? (
              <g transform={`translate(${n.x} ${n.y}) scale(${(n.half - 1) / 20})`}>
                <Gear kind="drive" className={cx(s.gear, "gear-core")} face />
              </g>
            ) : (
              <rect x={n.x - n.half} y={n.y - n.half} width={z.tile} height={z.tile} rx="5" className={picture(node.logo)?.plate ? s.plate : undefined} />
            )}
            <Logo name={node.logo} x={n.x} y={n.y} size={z.logo} />
            <Lines n={n} shape={shape} />
            {node.step && (
              <g className={s.badge} transform={`translate(${n.x + n.half - (node.core ? 10 : 3)} ${n.y - n.half + (node.core ? 10 : 3)})`} data-done={(state && state.done >= node.step) || undefined}>
                <circle r="10" /><text className={s.number} y="3.8">{node.step}</text>
              </g>
            )}
          </g>
        );
      })}

      <g className={s.marks}>
        {pipes.map((p) => {
          const label = shape === "wide" && p.label;
          if (!p.step && !label) return null;
          return (
            <g key={p.id} transform={`translate(${p.at.join(" ")})`} data-done={(state && p.step && state.done >= p.step) || undefined}>
              {p.step && <><circle r="10" /><text className={s.number} y="3.8">{p.step}</text></>}
              {label && <text className={s.label} {...labelAt(p.side, !!p.step)}>{label}</text>}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

interface ArchitectureProps {
  arch: Arch;
  /** "print" draws it as a newspaper plate. */
  variant?: "panel" | "print";
  /** Shown under the drawing with the caption, e.g. "Fig. 1." */
  figure?: string;
}

/** An architecture diagram: official logos in their zones, joined by pipes, with the numbered steps underneath. */
export function Architecture({ arch, variant = "panel", figure }: ArchitectureProps) {
  return (
    <Live className={s.dg} variant={variant}>
      <figcaption className={figure ? s.caption : "sr-only"}>
        {figure && <><b>{figure}</b> {arch.caption}<span className="sr-only"> </span></>}
        <span className={figure ? "sr-only" : undefined}>{arch.description}</span>
      </figcaption>
      <div className={s.plan}>
        <Drawing arch={arch} shape="wide" />
        <Drawing arch={arch} shape="tall" />
        <ol className={s.steps}>
          {arch.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </div>
      {arch.also?.map((row) => (
        <div key={row.label} className={s.also}>
          <p>{row.label}</p>
          <ul>{row.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      ))}
    </Live>
  );
}
