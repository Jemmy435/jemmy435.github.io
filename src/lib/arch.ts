/**
 * Geometry for the architecture diagrams: where text goes, how pipes run between
 * logos, and where their numbers sit. All numbers are drawing units (one is about
 * one pixel at full size). A mistake in a drawing stops the build.
 */
import type { ArchDrawing, ArchNode, Side, Spot } from "@/types/content";

type Point = readonly [x: number, y: number];

/** Sizes in the wide drawing and in the tall one for phones. */
export const SIZES = {
  wide: { tile: 56, logo: 34, gear: 47, name: 17, note: 15.5, bend: 11 },
  tall: { tile: 44, logo: 28, gear: 37, name: 15, note: 0, bend: 9 },
} as const;
export type Shape = keyof typeof SIZES;

/** Room between a logo and the end of a pipe. */
const GAP = 5;
export const ARROW = 11;

export const lines = (text: string | undefined) => (text ? text.split("\n") : []);
const round = (v: number) => Math.round(v * 10) / 10;

/** What a node takes up around its centre, and the text it shows. */
export function layoutNode(node: ArchNode, [x, y, label = "below"]: Spot, shape: Shape) {
  const z = SIZES[shape];
  const half = node.core ? z.gear : z.tile / 2;
  const name = lines(shape === "tall" ? (node.brief ?? node.name) : node.name);
  const note = shape === "tall" ? [] : lines(node.note);
  const text = name.length * z.name + note.length * z.note;
  const above = label === "above" ? text + 8 : 0;
  const below = label === "below" ? text + 8 : 0;
  // First baseline: under the logo, over it, or beside it and centred on it
  const first =
    label === "below" ? y + half + z.name + 1
    : label === "above" ? y - half - text + z.name - 9
    : y - text / 2 + z.name * 0.76;
  const tx = label === "right" ? x + half + 12 : label === "left" ? x - half - 12 : x;
  const anchor = label === "right" ? "start" : label === "left" ? "end" : "middle";
  return { x, y, half, name, note, first: round(first), tx, anchor, top: y - half - above, bottom: y + half + below } as const;
}

export type PlacedNode = ReturnType<typeof layoutNode>;

/**
 * A route in words: "entra.b y230 runbook.t-24 @0.4 above".
 * It starts at a side of a node or zone (t, r, b or l, optionally moved along that side), runs
 * to any x or y given on the way, and ends at another side, always at right angles.
 * "@0.4" puts the number at 40% of the way; the last word is the side its label is on.
 */
export function route(spec: string, nodes: Record<string, PlacedNode>, drawing: ArchDrawing) {
  const words = spec.trim().split(/\s+/);
  const fail = (why: string): never => { throw new Error(`Diagram route "${spec}": ${why}`); };

  const anchor = (word: string): { at: Point; side: string } => {
    const m = /^([\w-]+)\.([trbl])([+-]\d+)?$/.exec(word);
    if (!m) return fail(`"${word}" is not a side such as "teams.l"`);
    const [, id = "", side = "", shift = "0"] = m;
    const d = Number(shift);
    const n = nodes[id];
    if (n) {
      if (side === "t") return { at: [n.x + d, n.top - GAP], side };
      if (side === "b") return { at: [n.x + d, n.bottom + GAP - 3], side };
      return { at: [side === "l" ? n.x - n.half - GAP : n.x + n.half + GAP, n.y + d], side };
    }
    const box = drawing.zones[id];
    if (!box) return fail(`there is no node or zone "${id}"`);
    const [bx, by, bw, bh] = box;
    if (side === "t") return { at: [bx + bw / 2 + d, by - 2], side };
    if (side === "b") return { at: [bx + bw / 2 + d, by + bh + 2], side };
    return { at: [side === "l" ? bx - 2 : bx + bw + 2, by + bh / 2 + d], side };
  };

  let mark = 0.5;
  let labelSide: Side | undefined;
  const path = words.filter((w) => {
    if (w.startsWith("@")) { mark = Number(w.slice(1)); return false; }
    if (w === "above" || w === "below" || w === "left" || w === "right") { labelSide = w; return false; }
    return true;
  });
  if (path.length < 2) fail("needs a start and an end");

  const start = anchor(path[0]!);
  const end = anchor(path[path.length - 1]!);
  const pts: Point[] = [start.at];
  const last = () => pts[pts.length - 1]!;
  const go = (x: number, y: number) => { if (x !== last()[0] || y !== last()[1]) pts.push([x, y]); };

  const vias = path.slice(1, -1);
  const endFlat = end.side === "l" || end.side === "r";
  const startFlat = start.side === "l" || start.side === "r";
  if (vias.length === 0 && startFlat === endFlat) {
    // Same direction at both ends but not in line: bend halfway
    if (startFlat && start.at[1] !== end.at[1]) vias.push(`x${(start.at[0] + end.at[0]) / 2}`);
    if (!startFlat && start.at[0] !== end.at[0]) vias.push(`y${(start.at[1] + end.at[1]) / 2}`);
  }
  for (const v of vias) {
    const m = /^([xy])(-?[\d.]+)$/.exec(v);
    if (!m) { fail(`"${v}" is not an x or y`); continue; }
    if (m[1] === "x") go(Number(m[2]), last()[1]);
    else go(last()[0], Number(m[2]));
  }
  if (endFlat) go(last()[0], end.at[1]);
  else go(end.at[0], last()[1]);
  go(...end.at);
  return { points: pts, mark, labelSide };
}

const dist = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const toward = (a: Point, b: Point, d: number): Point => {
  const l = dist(a, b) || 1;
  return [round(a[0] + ((b[0] - a[0]) * d) / l), round(a[1] + ((b[1] - a[1]) * d) / l)];
};
/** Direction of travel from a to b, in degrees. */
const heading = (a: Point, b: Point) => round((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI);

/** Turns the corner points of a route into a pipe: its path with round bends, flanges, arrowhead and mark. */
export function pipe(points: readonly Point[], mark: number, bend: number) {
  const n = points.length;
  const tip = points[n - 1]!;
  const angle = heading(points[n - 2]!, tip);
  // The pipe ends where the arrowhead starts
  const pts: Point[] = [...points.slice(0, -1), toward(tip, points[n - 2]!, ARROW - 1)];

  let d = `M${pts[0]![0]} ${pts[0]![1]}`;
  for (let i = 1; i < n - 1; i++) {
    const [a, b, c] = [pts[i - 1]!, pts[i]!, pts[i + 1]!];
    const r = Math.min(bend, dist(a, b) / 2, dist(b, c) / 2);
    const p = toward(b, a, r);
    const q = toward(b, c, r);
    d += ` L${p[0]} ${p[1]} Q${b[0]} ${b[1]} ${q[0]} ${q[1]}`;
  }
  d += ` L${pts[n - 1]![0]} ${pts[n - 1]![1]}`;

  // Walk along the route to the mark
  const total = points.slice(1).reduce((sum, p, i) => sum + dist(points[i]!, p), 0);
  let left = total * mark;
  let at: Point = points[0]!;
  let flat = true;
  for (let i = 1; i < n; i++) {
    const seg = dist(points[i - 1]!, points[i]!);
    flat = points[i - 1]![1] === points[i]![1];
    at = toward(points[i - 1]!, points[i]!, Math.min(left, seg));
    if (left <= seg) break;
    left -= seg;
  }
  return { d, tip, angle, start: pts[0]!, startAngle: heading(points[0]!, points[1]!), at, flat, total: round(total) };
}
