"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { H, LAKE_END, SHORE, TOP, W, X0, X1, scene, type Block, type Cloud } from "@/lib/scene";
import s from "./LakeScene.module.css";

/*
 * Hero backdrop: a lake city at the foot of the mountains, in flat layers.
 * Day (light theme): blue sky, sunlit stone, glass roofs and white clouds.
 * Night (dark theme): stars, lit windows and lamps, the palace glowing
 * through its glass, fireflies on the promenade.
 * Motion is slow and sparse: drifting clouds, a pod on the viaduct, a ferry,
 * light on the water, the fountain. Layers drift a little with the pointer.
 * Nothing moves with reduced motion.
 */

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Four-point star centred on (x, y). */
const star = (x: number, y: number, r: number, waist = 0.2) => {
  const k = r * waist;
  return `M${x} ${y - r} L${x + k} ${y - k} L${x + r} ${y} L${x + k} ${y + k} L${x} ${y + r} L${x - k} ${y + k} L${x - r} ${y} L${x - k} ${y - k} Z`;
};

function CloudShape({ cloud }: { cloud: Cloud }) {
  return (
    <g transform={`translate(${cloud.x} ${cloud.y})`}>
      <g className={s.drift} style={vars({ "--drift": `${cloud.drift}px`, "--dur": `${cloud.dur}s` })}>
        <g clipPath="url(#ls-flat)" fill="url(#ls-cloud)">
          {cloud.puffs.map((p, i) => <circle key={i} cx={p.cx} cy={p.cy} r={p.r} />)}
        </g>
      </g>
    </g>
  );
}

/** Fills the hero: clouds by day, stars by night. */
function Sky() {
  return (
    <svg className={`${s.vars} ${s.sky}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ls-cloud" x1="0" y1="-58" x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" className={s.cloudHi} />
          <stop offset="1" className={s.cloudLo} />
        </linearGradient>
        <clipPath id="ls-flat" clipPathUnits="userSpaceOnUse">
          <rect x="-400" y="-300" width="800" height="300" />
        </clipPath>
      </defs>
      <g className={s.stars}>
        {scene.stars.map((st, i) => (
          <circle key={i} cx={st.x} cy={st.y} r={st.r} style={vars({ "--dur": `${st.dur}s`, "--delay": `${st.delay}s` })} />
        ))}
      </g>
      <g className={s.sparkles}>
        {scene.sparkles.map((sp, i) => (
          <path key={i} d={star(sp.x, sp.y, sp.r)} style={vars({ "--dur": `${sp.dur}s`, "--delay": `${sp.delay}s` })} />
        ))}
      </g>
      <g className={s.clouds}>
        {scene.clouds.map((c, i) => <CloudShape key={i} cloud={c} />)}
      </g>
    </svg>
  );
}

/** Limestone blocks: walls, mansard roofs, blue domes, cornices and windows that light up at night. */
function Blocks({ b, mirror }: { b: Block; mirror: boolean }) {
  return (
    <>
      <path d={b.walls} className={s.wall} />
      <path d={b.roofs} className={s.zinc} />
      <path d={b.domes} className={s.roof} />
      <path d={b.trims} className={s.trim} />
      <path d={b.windows} className={s.window} />
      <path d={b.lit} className={s.lit} />
      {!mirror &&
        b.flicker.map((f, i) => (
          <rect key={i} x={f.x} y={f.y} width={f.w} height={f.h} className={`${s.lit} ${s.flicker}`} style={vars({ "--dur": `${f.dur}s`, "--delay": `${f.delay}s` })} />
        ))}
    </>
  );
}

/** The far shore: headland, aqueduct, palace, waterfront and the town on its terraces. Drawn twice: once upright, once in the lake. */
function Shore({ mirror = false }: { mirror?: boolean }) {
  const { palace: p, waterfront: wf, town: t, observatory: o, aqueduct: a, city } = scene;
  return (
    <g>
      <path d={scene.trees} className={s.trees} />
      {/* A hazy city beyond the shore */}
      <path d={city.walls} className={s.city} />
      <path d={city.roofs} className={s.cityRoof} />
      <path d={city.lit} className={s.cityLit} />
      <path d={scene.treesFront} className={s.treesFront} />

      {/* Headland with the observatory */}
      <path d={o.rock} className={s.rock} />
      <path d={o.rockLit} className={s.rockLit} />
      <path d={o.body} className={s.wall} />
      <path d={o.dome} className={s.roof} />
      <path d={o.slit} className={s.slit} />
      <path d={`${o.scope} ${o.mast}`} className={s.iron} />
      <path d={o.windows} className={s.window} />
      <path d={o.windows} className={s.lit} />
      <circle cx={o.beacon.x} cy={o.beacon.y} r="2" className={s.beacon} />

      {/* Elevated aqueduct: two tiers of arches, the hydro channel, the pod line and a waterfall */}
      <path d={a.lower} className={s.wall} />
      <path d={a.upper} className={s.wall} />
      <path d={a.cornice} className={s.wallShade} />
      <path d={a.channel} className={s.channel} />
      <path d={a.sheet} className={s.sheet} />
      <path d={a.falls} className={s.falls} />
      <ellipse {...a.foam} className={s.foam} />
      <path d={a.spout} className={s.wallShade} />
      <g className={s.pod}>
        <path d="M6 584 H50 A6 6 0 0 1 50 596 H6 A6 6 0 0 1 6 584 Z" className={s.podBody} />
        <path d="M11 587 h6 v5 h-6 Z M21 587 h6 v5 h-6 Z M31 587 h6 v5 h-6 Z M41 587 h6 v5 h-6 Z" className={s.podWindow} />
        <circle cx="2.5" cy="590" r="1.4" className={s.podLight} />
      </g>

      {/* Waterworks tower and waterfront blocks */}
      <Blocks b={wf} mirror={mirror} />
      <path d={wf.tower.body} className={s.glass} />
      <path d={wf.tower.bands} className={s.ribs} />
      <path d={wf.tower.core} className={s.core} />
      <path d={wf.tower.mast} className={s.iron} />
      <circle cx={wf.tower.tip.x} cy={wf.tower.tip.y} r="1.6" className={s.beacon} />

      {/* Palace: glass wing halls and a domed centre */}
      <path d={p.walls} className={s.wall} />
      <path d={p.shade} className={s.wallShade} />
      <path d={p.caps} className={s.roof} />
      <path d={`${p.left.body} ${p.right.body} ${p.dome}`} className={s.glass} />
      <path d={`${p.left.body} ${p.right.body} ${p.dome}`} fill="url(#ls-warm)" className={s.glow} />
      <path d={`${p.left.ribs} ${p.right.ribs} ${p.domeRibs}`} className={s.ribs} />
      <path d={p.windows} className={s.window} />
      <path d={p.windows} className={s.lit} />
      <path d={p.door} className={s.door} />
      <path d={p.door} className={s.lit} />
      <g className={s.oculi}>
        {p.oculi.map((c) => <circle key={c.x} cx={c.x} cy={c.y} r="3" />)}
      </g>
      <path d={p.trims} className={s.trim} />
      <path d={p.pennants} className={s.pennant} />
      <path d={star(p.star.x, p.star.y, 10, 0.18)} className={s.finial} />

      {/* The town on its stone terraces: clock tower and iron mast */}
      <path d={t.hill} className={s.terrace} />
      <path d={t.ledges} className={s.ledge} />
      <path d={t.quay} className={s.quay} />
      <path d={t.quayArches} className={s.door} />
      <Blocks b={t} mirror={mirror} />
      <path d={t.belfry} className={s.door} />
      <circle cx={t.clock.cx} cy={t.clock.cy} r={t.clock.r} className={s.clockFace} />
      <line data-hand="h" x1={t.clock.cx} y1={t.clock.cy} x2={t.clock.cx} y2={t.clock.cy - 3.6} className={s.hand} transform={`rotate(305 ${t.clock.cx} ${t.clock.cy})`} />
      <line data-hand="m" x1={t.clock.cx} y1={t.clock.cy} x2={t.clock.cx} y2={t.clock.cy - 5.4} className={s.hand} transform={`rotate(60 ${t.clock.cx} ${t.clock.cy})`} />
      <path d={t.mast} className={s.mast} />
      {!mirror && (
        <>
          <circle className={s.ring} cx={t.tip.x} cy={t.tip.y} r="34" />
          <circle className={s.ring} cx={t.tip.x} cy={t.tip.y} r="34" style={vars({ "--delay": "-2s" })} />
        </>
      )}
      <circle cx={t.tip.x} cy={t.tip.y} r="2.2" className={s.redLight} />
    </g>
  );
}

function Lake() {
  return (
    <g>
      <rect x={X0} y={SHORE} width={X1 - X0} height={LAKE_END - SHORE} fill="url(#ls-lake)" className={s.lake} />
      {/* The far shore, upside down in the water */}
      <g clipPath="url(#ls-lake-clip)">
        <g className={s.reflection} transform={`matrix(1 0 0 -1 0 ${2 * SHORE})`}>
          <Shore mirror />
        </g>
      </g>
      <rect x={X0} y={SHORE} width={X1 - X0} height={LAKE_END - SHORE} fill="url(#ls-depth)" />
      <rect x={X0} y={SHORE} width={X1 - X0} height="3" className={s.haze} />
      <g className={s.shimmer}>
        {scene.shimmer.map((g, i) => (
          <path key={i} d={`M${g.x} ${g.y} h${g.w}`} style={vars({ "--dur": `${g.dur}s`, "--delay": `${g.delay}s` })} />
        ))}
      </g>

      {/* A sailboat at anchor and the ferry crossing */}
      <g transform="translate(1452 714)">
        <g className={s.bob}>
          <path d="M1.5 -31 V-3 H17 Z M-1.5 -27 V-3 H-12 Z" className={s.sail} />
          <path d="M0 0 V-32" className={s.iron} />
          <path d="M-16 0 H16 L11 6 H-11 Z" className={s.hull} />
        </g>
        <path d="M-14 9 H14" className={s.wake} />
      </g>
      <g className={s.ferry}>
        <path d="M-6 5 H-18 M-10 9 H-32" className={s.wake} />
        <path d="M0 0 H62 L56 9 H7 Z" className={s.hull} />
        <path d="M12 0 V-9 H46 V0 Z" className={s.wall} />
        <path d="M10 -9 H48 V-12 H10 Z" className={s.roof} />
        <path d="M16 -7 h5 v4 h-5 Z M24 -7 h5 v4 h-5 Z M32 -7 h5 v4 h-5 Z M40 -7 h5 v4 h-5 Z" className={s.window} />
        <path d="M16 -7 h5 v4 h-5 Z M24 -7 h5 v4 h-5 Z M32 -7 h5 v4 h-5 Z M40 -7 h5 v4 h-5 Z" className={s.lit} />
        <path d="M28 -12 V-19" className={s.iron} />
        <circle cx="28" cy="-20" r="1.4" className={s.beacon} />
      </g>
    </g>
  );
}

/** Small dome cap over a glass globe. */
const cap = (gx: number, gy: number, r: number) => `M${gx - 2.6} ${gy - r + 0.8} L${gx} ${gy - r - 2.8} L${gx + 2.6} ${gy - r + 0.8} Z`;

/** Ornate promenade lamp: fluted base, iron post with collars, scrolled arms and three glass globes. */
function Lamp({ x }: { x: number }) {
  const globes: Array<[number, number, number]> = [[x - 12, 770, 4.4], [x + 12, 770, 4.4], [x, 765, 5]];
  return (
    <g>
      {globes.map(([gx, gy]) => <circle key={gx} cx={gx} cy={gy} r="20" fill="url(#ls-halo)" className={s.halo} />)}
      <path d={`M${x} 846 V771 M${x} 785 C${x - 3} 779 ${x - 9} 781 ${x - 12} 775 M${x} 785 C${x + 3} 779 ${x + 9} 781 ${x + 12} 775`} className={s.post} />
      <circle cx={x - 5} cy="783" r="1.7" className={s.scroll} />
      <circle cx={x + 5} cy="783" r="1.7" className={s.scroll} />
      <path
        d={`M${x - 6} 866 H${x + 6} L${x + 5} 861 H${x + 3.5} L${x + 2.5} 846 H${x - 2.5} L${x - 3.5} 861 H${x - 5} Z M${x - 2.6} 820 h5.2 v2 h-5.2 Z M${x - 2.4} 796 h4.8 v2 h-4.8 Z ${globes.map(([gx, gy, r]) => cap(gx, gy, r)).join(" ")}`}
        className={s.ironFill}
      />
      {globes.map(([gx, gy, r]) => <circle key={gx} cx={gx} cy={gy} r={r} className={s.globe} />)}
    </g>
  );
}

/** A grand candelabrum on a stone pedestal, framing the view in the foreground. */
function Candelabrum({ x }: { x: number }) {
  const globes: Array<[number, number, number]> = [[x - 27, 704, 6], [x - 14, 695, 6.4], [x, 687, 7.2], [x + 14, 695, 6.4], [x + 27, 704, 6]];
  const arms = `M${x} 726 C${x - 9} 726 ${x - 22} 718 ${x - 27} 711 M${x} 726 C${x + 9} 726 ${x + 22} 718 ${x + 27} 711 M${x} 720 C${x - 5} 716 ${x - 11} 708 ${x - 14} 702 M${x} 720 C${x + 5} 716 ${x + 11} 708 ${x + 14} 702`;
  return (
    <g>
      {globes.map(([gx, gy]) => <circle key={gx} cx={gx} cy={gy} r="30" fill="url(#ls-halo)" className={s.halo} />)}
      <path d={`M${x - 16} 900 V874 H${x + 16} V900 Z M${x - 19} 874 h38 v-5 h-38 Z M${x - 13} 896 H${x + 13} M${x - 13} 880 H${x + 13}`} className={s.pedestal} />
      <path
        d={`M${x - 4.5} 869 L${x - 2.8} 716 H${x + 2.8} L${x + 4.5} 869 Z M${x - 5.5} 842 h11 v3 h-11 Z M${x - 4.6} 782 h9.2 v3 h-9.2 Z M${x - 4} 734 h8 v3 h-8 Z ${globes.map(([gx, gy, r]) => cap(gx, gy, r)).join(" ")} M${x - 1} 680 L${x} 670 L${x + 1} 680 Z`}
        className={s.ironFill}
      />
      <path d={arms} className={s.arm} />
      {globes.map(([gx, gy, r]) => <circle key={gx} cx={gx} cy={gy} r={r} className={s.globe} />)}
    </g>
  );
}

type Folk = { x: number; y: number; kind: "man" | "woman" | "child" | "dog" };
const FOLK: Folk[] = [
  { x: 300, y: 878, kind: "man" },
  { x: 312, y: 878, kind: "woman" },
  { x: 706, y: 892, kind: "child" },
  { x: 884, y: 864, kind: "man" },
  { x: 1150, y: 882, kind: "woman" },
  { x: 1166, y: 882, kind: "dog" },
  { x: 1386, y: 872, kind: "man" },
];

function Person({ x, y, kind }: Folk) {
  const body =
    kind === "dog" ? (
      <>
        <path d="M0 -5 Q5 -7.5 10 -5 V-3.2 Q5 -4.2 0 -3.2 Z M1 -3.6 V0 M3 -3.6 V0 M7.5 -3.6 V0 M9.5 -3.6 V0 M0.4 -4.6 L-2.4 -7" className={s.limbs} />
        <circle cx="11.2" cy="-6.6" r="1.9" />
        <path d="M-4.5 -13 Q3 -7 10.5 -7" className={s.leash} />
      </>
    ) : kind === "woman" ? (
      <>
        <circle cx="0" cy="-20" r="2.5" />
        <path d="M-2.6 -17.4 Q0 -19 2.6 -17.4 L5.4 -1 H-5.4 Z" />
        <path d="M-1.2 -27.5 L1.5 -13" className={s.limbs} />
        <path d="M-10 -26.6 Q-1.5 -35 7.5 -27.4 Q-1.4 -29.6 -10 -26.6 Z" className={s.parasol} />
      </>
    ) : (
      <g transform={kind === "child" ? "scale(0.66)" : undefined}>
        <circle cx="0" cy="-21" r="2.6" />
        <path d="M-3.2 -18 Q0 -19.6 3.2 -18 L3.8 -8 H-3.8 Z" />
        <path d="M-1.6 -8.5 V0 M1.6 -8.5 V0" className={s.limbs} />
        {kind === "man" && <path d="M-2.4 -23 H2.4 V-26.5 H-2.4 Z M-3.8 -23.4 H3.8 V-22.4 H-3.8 Z" />}
      </g>
    );
  return (
    <g transform={`translate(${x} ${y})`} className={s.folk}>
      {body}
    </g>
  );
}

function Promenade() {
  const p = scene.promenade;
  const f = p.fountain;
  return (
    <g>
      <path d={p.coping} className={s.rail} />
      <path d={p.balusters} className={s.rail} />
      <path d={p.baseRail} className={s.railShade} />
      <path d={p.floor} fill="url(#ls-floor)" className={s.floor} />
      <path d={p.joints} className={s.joints} />
      <path d={p.planterBoxes} className={s.rail} />
      <path d={p.hedges} className={s.bush} />

      {/* Tiered fountain */}
      <g transform="translate(0 -8)">
        <circle cx="640" cy="826" r="74" fill="url(#ls-glow)" className={s.fountainGlow} />
        <path d={f.stone} className={s.stone} />
        <path d={f.pool} className={s.pool} />
        <path d={f.jets} className={s.jet} />
      </g>

      {p.lamps.map((x) => <Lamp key={x} x={x} />)}
      {FOLK.map((folk) => <Person key={`${folk.x}-${folk.kind}`} {...folk} />)}
      {p.candelabra.map((x) => <Candelabrum key={x} x={x} />)}

      <g className={s.fireflies}>
        {scene.fireflies.map((ff, i) => (
          <circle key={i} cx={ff.x} cy={ff.y} r={ff.r} style={vars({ "--dur": `${ff.dur}s`, "--delay": `${ff.delay}s` })} />
        ))}
      </g>
    </g>
  );
}

export function LakeScene() {
  const svg = useRef<SVGSVGElement>(null);

  // The clock shows the visitor's local time
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const { cx, cy } = scene.town.clock;
    const set = () => {
      const now = new Date();
      const m = now.getMinutes();
      const h = (now.getHours() % 12) + m / 60;
      el.querySelectorAll('[data-hand="h"]').forEach((line) => line.setAttribute("transform", `rotate(${(h * 30).toFixed(1)} ${cx} ${cy})`));
      el.querySelectorAll('[data-hand="m"]').forEach((line) => line.setAttribute("transform", `rotate(${m * 6} ${cx} ${cy})`));
    };
    set();
    const id = setInterval(set, 20_000);
    return () => clearInterval(id);
  }, []);

  // Layers drift a little with the pointer
  useEffect(() => {
    const host = svg.current?.closest("section");
    if (!host) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    let target = 0;
    let current = 0;
    let raf = 0;
    const tick = () => {
      current += (target - current) * 0.06;
      host.style.setProperty("--px", current.toFixed(3));
      raf = Math.abs(target - current) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      target = ((e.clientX - box.left) / box.width - 0.5) * 2;
      kick();
    };
    const onLeave = () => {
      target = 0;
      kick();
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <Sky />
      <svg ref={svg} className={`${s.vars} ${s.scene}`} viewBox={`0 ${TOP} ${W} ${H - TOP}`} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="ls-horizon" x1="0" y1={TOP} x2="0" y2={SHORE} gradientUnits="userSpaceOnUse">
            <stop offset="0" className={s.hzTop} />
            <stop offset="1" className={s.hzLow} />
          </linearGradient>
          <linearGradient id="ls-bank" x1="0" y1="-48" x2="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" className={s.bankHi} />
            <stop offset="1" className={s.bankLo} />
          </linearGradient>
          <linearGradient id="ls-lake" x1="0" y1={SHORE} x2="0" y2={LAKE_END} gradientUnits="userSpaceOnUse">
            <stop offset="0" className={s.lakeHi} />
            <stop offset="1" className={s.lakeLo} />
          </linearGradient>
          {/* Reflections fade with depth */}
          <linearGradient id="ls-depth" x1="0" y1={SHORE} x2="0" y2={LAKE_END} gradientUnits="userSpaceOnUse">
            <stop offset="0.05" className={s.depthClear} />
            <stop offset="0.85" className={s.depthFull} />
          </linearGradient>
          <linearGradient id="ls-floor" x1="0" y1="844" x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0" className={s.floorHi} />
            <stop offset="1" className={s.floorLo} />
          </linearGradient>
          <linearGradient id="ls-warm" x1="0" y1="480" x2="0" y2="612" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#b9a8ff" />
            <stop offset="0.55" stopColor="#ffd98f" />
            <stop offset="1" stopColor="#ffc56b" />
          </linearGradient>
          <radialGradient id="ls-halo">
            <stop offset="0" stopColor="#ffd38a" stopOpacity="0.6" />
            <stop offset="1" stopColor="#ffd38a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ls-glow">
            <stop offset="0" stopColor="#67e8f9" stopOpacity="0.32" />
            <stop offset="1" stopColor="#67e8f9" stopOpacity="0" />
          </radialGradient>
          <clipPath id="ls-lake-clip">
            <rect x={X0} y={SHORE} width={X1 - X0} height={LAKE_END - SHORE} />
          </clipPath>
        </defs>

        <rect x={X0} y={TOP} width={X1 - X0} height={SHORE - TOP} fill="url(#ls-horizon)" />

        {/* Far range, with a cloud bank in its valleys */}
        <g className={s.layer} style={vars({ "--depth": "-3px" })}>
          <g transform="translate(0 478)" fill="url(#ls-bank)" className={s.bank}>
            {scene.bank.map((c, i) => <circle key={i} cx={c.cx} cy={c.cy} r={c.r} />)}
          </g>
          <path d={scene.far} className={s.far} />
          <path d={scene.farLit} className={s.farLit} />
          <path d={scene.snow} className={s.snow} />
          <path d={scene.farRims} className={s.rim} />
        </g>

        {/* Mist, then the nearer range */}
        <g className={s.layer} style={vars({ "--depth": "-5px" })}>
          <g transform="translate(0 560)" fill="url(#ls-bank)" className={s.mist}>
            {scene.mist.map((c, i) => <circle key={i} cx={c.cx} cy={c.cy} r={c.r} />)}
          </g>
          <path d={scene.mid} className={s.mid} />
          <path d={scene.midLit} className={s.midLit} />
          <path d={scene.midRims} className={s.rim} />
        </g>

        <g className={s.layer} style={vars({ "--depth": "-8px" })}>
          <Shore />
          <Lake />
        </g>

        <g className={s.layer} style={vars({ "--depth": "-14px" })}>
          <Promenade />
        </g>
      </svg>
      <div className={s.veil} aria-hidden="true" />
    </>
  );
}
