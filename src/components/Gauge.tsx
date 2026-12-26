import s from "./Gauge.module.css";

/** A brass pressure gauge: the needle sweeps from 0 to max. */
export function Gauge({ value, max, label }: { value: number; max: number; label: string }) {
  const frac = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const cx = 70;
  const cy = 70;
  const r = 54;
  const point = (t: number, rad: number) => {
    const a = Math.PI + t * Math.PI; // left to right over the top
    return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)] as const;
  };
  const [ex, ey] = point(frac, r);
  return (
    <div className={s.gauge} role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
      <svg viewBox="0 0 140 84" aria-hidden="true" focusable="false">
        <path className={s.bezel} d={`M${cx - r - 8} ${cy} A${r + 8} ${r + 8} 0 0 1 ${cx + r + 8} ${cy}`} />
        <path className={s.face} d={`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} Z`} />
        <path className={s.track} d={`M${cx - r + 6} ${cy} A${r - 6} ${r - 6} 0 0 1 ${cx + r - 6} ${cy}`} />
        {frac > 0 && (
          <path
            className={s.fill}
            d={`M${cx - r + 6} ${cy} A${r - 6} ${r - 6} 0 0 1 ${point(frac, r - 6)[0].toFixed(2)} ${point(frac, r - 6)[1].toFixed(2)}`}
          />
        )}
        {Array.from({ length: max + 1 }, (_, i) => {
          const [x1, y1] = point(i / max, r - 12);
          const [x2, y2] = point(i / max, r - 2);
          return <line key={i} className={s.tick} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
        <line className={s.needle} x1={cx} y1={cy} x2={ex * 0.82 + cx * 0.18} y2={ey * 0.82 + cy * 0.18} />
        <rect className={s.cap} x={cx - 3.5} y={cy - 3.5} width="7" height="7" transform={`rotate(45 ${cx} ${cy})`} />
      </svg>
      <p className={s.label}>{label.replace(/^./, (c) => c.toUpperCase())}: {value} of {max}</p>
    </div>
  );
}
