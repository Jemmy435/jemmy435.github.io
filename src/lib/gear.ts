/**
 * Flat clockwork gears for the scroll conduit and the architecture diagrams.
 * All coordinates are centred on (0, 0).
 */

const q = (v: number) => Math.round(v * 100) / 100;

/**
 * Outline of a spur gear: `teeth` trapezoid teeth between the root radius `ri`
 * and the tip radius `ro`. Tooth 0 points straight up, so two gears mesh when
 * one is turned half a tooth relative to the other.
 */
export function gearPath(teeth: number, ro: number, ri: number): string {
  const pitch = (Math.PI * 2) / teeth;
  const at = (r: number, a: number) => `${q(r * Math.sin(a))} ${q(-r * Math.cos(a))}`;
  let d = "";
  for (let k = 0; k < teeth; k++) {
    const a = k * pitch - pitch * 0.25;
    d += `${k === 0 ? "M" : " L"}${at(ri, a)} L${at(ro, a + pitch * 0.12)} L${at(ro, a + pitch * 0.38)} L${at(ri, a + pitch * 0.5)}`;
    d += ` A${q(ri)} ${q(ri)} 0 0 1 ${at(ri, a + pitch)}`;
  }
  return `${d} Z`;
}

/** Spokes from the hub ring to the rim, as one path of straight lines. */
export function spokesPath(count: number, from: number, to: number, turn = 0): string {
  let d = "";
  for (let k = 0; k < count; k++) {
    const a = turn + (k / count) * Math.PI * 2;
    d += ` M${q(from * Math.sin(a))} ${q(-from * Math.cos(a))} L${q(to * Math.sin(a))} ${q(-to * Math.cos(a))}`;
  }
  return d.trim();
}

/** Pre-built gears with matching tooth size: a 12-tooth drive gear and the 8-tooth pinion that meshes with it. */
export const DRIVE = { teeth: 12, ro: 20, ri: 16.5, path: gearPath(12, 20, 16.5), spokes: spokesPath(6, 5, 13) };
export const PINION = { teeth: 8, ro: 13.9, ri: 10.4, path: gearPath(8, 13.9, 10.4), spokes: spokesPath(4, 3.5, 8, Math.PI / 4) };
/** Distance between the two centres: the sum of the pitch radii. */
export const MESH = 30.4;
/** The pinion turns this much faster than the drive, the other way. */
export const RATIO = DRIVE.teeth / PINION.teeth;

/**
 * Starting angle (degrees) for the pinion so its teeth sit in the drive's gaps
 * when the pinion's centre lies `theta` degrees clockwise from straight up.
 */
export function meshPhase(theta: number): number {
  const p1 = 360 / DRIVE.teeth;
  const p2 = 360 / PINION.teeth;
  return q(theta + 180 - p2 * (0.5 - theta / p1));
}

/** Pinion centre offset for a given direction, in the gears' units. */
export function meshOffset(theta: number) {
  const a = (theta * Math.PI) / 180;
  return { x: q(MESH * Math.sin(a)), y: q(-MESH * Math.cos(a)) };
}

/**
 * Starting angle (degrees) for gear B (`nb` teeth) so it meshes with gear A
 * (`na` teeth, turned to `phaseA` degrees) when B's centre lies `theta` degrees
 * clockwise from straight up, seen from A.
 */
export function meshPhaseFor(na: number, phaseA: number, nb: number, theta: number): number {
  const pa = 360 / na;
  const pb = 360 / nb;
  return q(theta + 180 - pb * (0.5 - (theta - phaseA) / pa));
}
