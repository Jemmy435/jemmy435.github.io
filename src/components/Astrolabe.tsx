/**
 * A precision astrolabe drawn as a CAD schematic: 1px hairlines only, no fills.
 * The inner rete turns slowly with page scroll (--spin, set by ScrollSpin).
 */
const R = 280;

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: +(r * Math.cos(a)).toFixed(2), y: +(r * Math.sin(a)).toFixed(2) };
};

/** Degree ticks on the limb: every 2°, longer every 10°, longest every 30°. */
const LIMB_TICKS = Array.from({ length: 180 }, (_, i) => {
  const deg = i * 2;
  const inner = deg % 30 === 0 ? R - 24 : deg % 10 === 0 ? R - 15 : R - 8;
  return { a: polar(inner, deg), b: polar(R, deg), key: deg };
});

/** Finer ring of ticks every 5° on the inner scale. */
const INNER_TICKS = Array.from({ length: 72 }, (_, i) => {
  const deg = i * 5;
  return { a: polar(170, deg), b: polar(deg % 15 === 0 ? 182 : 176, deg), key: deg };
});

/** Small diamond markers riding on the rete. */
const RETE_MARKS = [28, 104, 166, 232, 300].map((deg) => {
  const p = polar(150, deg);
  return { x: p.x, y: p.y - 40, key: deg };
});

const STAR = "M0 -26 L4 -4 L26 0 L4 4 L0 26 L-4 4 L-26 0 L-4 -4 Z";

export function Astrolabe({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="-300 -300 600 600"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      focusable="false"
    >
      <g vectorEffect="non-scaling-stroke">
        {/* Limb and scales */}
        <circle r={R} vectorEffect="non-scaling-stroke" />
        <circle r={R - 24} vectorEffect="non-scaling-stroke" />
        {LIMB_TICKS.map((t) => (
          <line key={t.key} x1={t.a.x} y1={t.a.y} x2={t.b.x} y2={t.b.y} vectorEffect="non-scaling-stroke" />
        ))}
        <circle r={230} strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
        <circle r={182} vectorEffect="non-scaling-stroke" />
        <circle r={170} vectorEffect="non-scaling-stroke" />
        {INNER_TICKS.map((t) => (
          <line key={t.key} x1={t.a.x} y1={t.a.y} x2={t.b.x} y2={t.b.y} vectorEffect="non-scaling-stroke" />
        ))}
        <circle r={110} vectorEffect="non-scaling-stroke" />
        <circle r={60} vectorEffect="non-scaling-stroke" />

        {/* Crosshair and diagonals */}
        <path d={`M${-R - 14} 0 H${R + 14} M0 ${-R - 14} V${R + 14}`} vectorEffect="non-scaling-stroke" />
        <path
          d={`M${polar(60, 45).x} ${polar(60, 45).y} L${polar(256, 45).x} ${polar(256, 45).y}
              M${polar(60, 135).x} ${polar(60, 135).y} L${polar(256, 135).x} ${polar(256, 135).y}
              M${polar(60, 225).x} ${polar(60, 225).y} L${polar(256, 225).x} ${polar(256, 225).y}
              M${polar(60, 315).x} ${polar(60, 315).y} L${polar(256, 315).x} ${polar(256, 315).y}`}
          strokeDasharray="3 5"
          vectorEffect="non-scaling-stroke"
        />

        {/* Rete: an off-centre ecliptic ring and a rule, turning with scroll */}
        <g style={{ transform: "rotate(calc(var(--spin, 0) * 0.22deg))" }}>
          <circle cy={-40} r={150} vectorEffect="non-scaling-stroke" />
          <circle cy={-40} r={138} strokeDasharray="1 4" vectorEffect="non-scaling-stroke" />
          {RETE_MARKS.map((m) => (
            <path
              key={m.key}
              d={`M${m.x} ${m.y - 6} L${m.x + 6} ${m.y} L${m.x} ${m.y + 6} L${m.x - 6} ${m.y} Z`}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path d={`M${-R + 30} 0 L${R - 30} 0`} transform="rotate(-28)" vectorEffect="non-scaling-stroke" />
          <path d="M-8 -3 L8 -3 M-8 3 L8 3" transform="rotate(-28) translate(240 0)" vectorEffect="non-scaling-stroke" />
        </g>

        {/* Four-point star at the centre */}
        <circle r={9} vectorEffect="non-scaling-stroke" />
        <path d={STAR} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}
