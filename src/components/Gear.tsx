import { DRIVE, PINION } from "@/lib/gear";

/**
 * One flat brass gear, centred on (0, 0): a toothed rim, an inner ring,
 * spokes and a hub. Colours come from CSS (`currentColor` for the line work,
 * --gear-fill for the body, --gear-hub for the hub), so callers decide
 * how it looks lit or unlit and how it turns.
 */
export function Gear({ kind, className, face = false }: { kind: "drive" | "pinion"; className?: string; face?: boolean }) {
  const g = kind === "drive" ? DRIVE : PINION;
  return (
    <g className={className}>
      <path d={g.path} fill="var(--gear-fill, transparent)" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle r={g.ri - 3.2} fill="none" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" vectorEffect="non-scaling-stroke" />
      {/* A plain face leaves room for an icon in the middle */}
      {face && <circle r={g.ri - 5} fill="var(--gear-face, transparent)" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" vectorEffect="non-scaling-stroke" />}
      {!face && (
        <>
          <path d={g.spokes} stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <circle r={kind === "drive" ? 5 : 3.6} fill="var(--gear-hub, transparent)" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <circle r="1.4" fill="currentColor" />
        </>
      )}
    </g>
  );
}
