"use client";

import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import { H, LAKE_END, SHORE, TOP, W, X0, X1, scene, type Block, type FacetCloud, type Peak } from "@/lib/scene";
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

/** One faceted peak: shades 0–4 from lit to deep shadow, then the snow cap. */
function Facets({ peak, tone }: { peak: Peak; tone: "far" | "main" | "hill" }) {
  return (
    <g className={s[tone]}>
      {peak.facets.map((d, i) => (d ? <path key={i} d={d} className={s[`f${i}`]} /> : null))}
      {peak.snow && <path d={peak.snow} className={s.peakSnow} />}
    </g>
  );
}

function AngularCloud({ cloud }: { cloud: FacetCloud }) {
  return (
    <g transform={`translate(${cloud.x} ${cloud.y})`}>
      <g className={s.drift} style={vars({ "--drift": `${cloud.drift}px`, "--dur": `${cloud.dur}s` })}>
        <path d={cloud.light} className={s.cloudLight} />
        <path d={cloud.shade} className={s.cloudShade} />
      </g>
    </g>
  );
}

/** Fills the hero: clouds by day, stars by night. */
function Sky() {
  return (
    <svg className={`${s.vars} ${s.sky}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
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
        {scene.facetClouds.map((c, i) => <AngularCloud key={i} cloud={c} />)}
      </g>
    </svg>
  );
}

/** Column with a gilded armillary sphere; a beam of light rises from it into the sky. */
function Monument({ mirror }: { mirror: boolean }) {
  const m = scene.monument;
  const { x, y, r } = m.sphere;
  return (
    <g>
      {/* A blade of blue light: wide and bright at the sphere, narrowing to a sharp point as it fades into the sky */}
      <path d={`M${m.beam.x - 34} ${m.beam.y} L${m.beam.x} ${m.beam.y - 1150} L${m.beam.x + 34} ${m.beam.y} Z`} fill="url(#ls-beam-soft)" className={s.beam} />
      <path d={`M${m.beam.x - 13} ${m.beam.y} L${m.beam.x} ${m.beam.y - 1150} L${m.beam.x + 13} ${m.beam.y} Z`} fill="url(#ls-beam)" className={`${s.beam} ${mirror ? "" : s.beamPulse}`} />
      <path d={`M${m.beam.x - 3.5} ${m.beam.y} L${m.beam.x} ${m.beam.y - 1150} L${m.beam.x + 3.5} ${m.beam.y} Z`} fill="url(#ls-beam)" className={s.beamCore} />
      <path d={m.base} className={s.pedestal} />
      <path d={m.column} className={s.pedestal} />
      <path d={m.flutes} className={s.ledge} />
      <circle cx={x} cy={y} r={r + 6} fill="url(#ls-orb-glow)" className={s.sphereGlow} />
      <g className={s.sphere}>
        <circle cx={x} cy={y} r={r} />
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.38} transform={`rotate(-28 ${x} ${y})`} />
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.38} transform={`rotate(28 ${x} ${y})`} />
        <path d={`M${x} ${y - r - 4} V${y + r + 3}`} />
      </g>
      <path d={star(x, y, 4.2, 0.2)} className={s.finial} />
    </g>
  );
}

/** The curved water bridge over the lake, with its tram. */
function Bridge({ moving }: { moving: boolean }) {
  const b = scene.bridge;
  const tram = (
    <g>
      <path d="M-15 -6 H13 Q18 -6 18 -1 V3 H-17 V-3 Q-17 -6 -15 -6 Z" className={s.tram} />
      <path d="M-12 -4 h5 v3.5 h-5 Z M-5 -4 h5 v3.5 h-5 Z M2 -4 h5 v3.5 h-5 Z M9 -4 h5 v3.5 h-5 Z" className={s.tramWindow} />
      <circle cx="16.5" cy="0.5" r="1.2" className={s.podLight} />
    </g>
  );
  return (
    <g>
      <path d={b.pierShadows} className={s.pierShadow} />
      <path d={b.piers} className={s.wall} />
      <path d={b.deck} className={s.wall} />
      <path d={b.deck} className={s.deckShade} />
      {/* The top of the bridge is a waterway: teal water between cream parapets */}
      <path d={b.band} className={s.waterway} />
      <path d={b.channel} className={s.bridgeWater} />
      <path d={b.rail} className={s.parapet} />
      <path d={b.channel} className={s.parapetNear} />
      {moving ? (
        <g>
          {tram}
          <animateMotion dur="24s" repeatCount="indefinite" path={b.route} rotate="auto" />
          <animateTransform attributeName="transform" type="scale" values="1.45;0.5" dur="24s" repeatCount="indefinite" additive="sum" />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.9;1" dur="24s" repeatCount="indefinite" />
        </g>
      ) : (
        <g transform="translate(300 664) rotate(-11) scale(1.05)">{tram}</g>
      )}
    </g>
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
  const { palace: p, waterfront: wf, town: t, monument: m, city } = scene;
  return (
    <g>
      <path d={scene.trees} className={s.trees} />
      {/* A hazy city beyond the shore */}
      <path d={city.walls} className={s.city} />
      <path d={city.roofs} className={s.cityRoof} />
      <path d={city.lit} className={s.cityLit} />
      <path d={scene.treesFront} className={s.treesFront} />
      <path d={scene.shorePines.dark} className={s.pine} />
      <path d={scene.shorePines.lit} className={s.pineLit} />
      <path d={scene.beach} className={s.beach} />

      {/* Headland with the monument and its beam of light */}
      <path d={m.rock} className={s.rock} />
      <path d={m.rockLit} className={s.rockLit} />
      <path d={m.grass} className={s.meadow} />
      <Monument mirror={mirror} />

      {/* Waterworks tower and waterfront blocks */}
      <Blocks b={wf} mirror={mirror} />
      <path d={wf.tower.body} className={s.glass} />
      <path d={wf.tower.bands} className={s.ribs} />
      <path d={wf.tower.core} className={s.core} />
      <path d={wf.tower.mast} className={s.iron} />
      <circle cx={wf.tower.tip.x} cy={wf.tower.tip.y} r="1.6" className={s.beacon} />

      {/* Civic hall: stepped tower with a gilded crown, glazed hall, colonnaded wings */}
      <path d={p.walls} className={s.wall} />
      <path d={p.shade} className={s.wallShade} />
      <path d={p.glass} className={s.glass} />
      <path d={p.glass} fill="url(#ls-warm)" className={s.glow} />
      <path d={p.mullions} className={s.ribs} />
      <path d={p.windows} className={s.window} />
      <path d={p.windows} className={s.lit} />
      <path d={p.trims} className={s.trim} />
      <path d={p.gold} className={s.pennant} />
      <path d={p.pennants} className={s.pennant} />
      <path d={p.jets} className={s.hallJet} />
      {p.lamps.map((l) => (
        <g key={l.x}>
          <circle cx={l.x} cy={l.y} r="14" fill="url(#ls-halo)" className={s.halo} />
          <circle cx={l.x} cy={l.y} r="3.2" className={s.globe} />
        </g>
      ))}
      <path d={star(p.star.x, p.star.y, 9, 0.18)} className={s.finial} />

      {/* The town on its stone terraces: clock tower and iron mast */}
      <path d={t.hill} className={s.terrace} />
      <path d={t.ledges} className={s.ledge} />
      <path d={scene.hillPines.dark} className={s.pine} />
      <path d={scene.hillPines.lit} className={s.pineLit} />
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

function Lake({ moving }: { moving: boolean }) {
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
      <rect x={X0} y={SHORE} width={X1 - X0} height="22" fill="url(#ls-shallow)" />
      <rect x={X0} y={SHORE} width={X1 - X0} height="3" className={s.haze} />
      <g className={s.shimmer}>
        {scene.shimmer.map((g, i) => (
          <path key={i} d={`M${g.x} ${g.y} h${g.w}`} style={vars({ "--dur": `${g.dur}s`, "--delay": `${g.delay}s` })} />
        ))}
      </g>

      {/* A small island with one tree, and its reflection */}
      <g>
        <ellipse cx="1297" cy="752" rx="30" ry="4" className={s.islandShadow} />
        <path d={scene.island.side} className={s.islandSide} />
        <path d={scene.island.top} className={s.meadow} />
        <path d={scene.island.trunk} className={s.trunk} />
        <circle {...scene.island.crown} className={s.pine} />
        <circle cx={scene.island.crown.cx - 2} cy={scene.island.crown.cy - 2} r="4" className={s.pineLit} />
      </g>
      <Bridge moving={moving} />

      {/* A sailboat at anchor and the ferry crossing */}
      <g transform="translate(1500 770)">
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

const REDUCE = "(prefers-reduced-motion: reduce)";
const onMotionChange = (cb: () => void) => {
  const mq = matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
/** True once we know motion is welcome; false on the server and for reduced motion. */
function useMotion() {
  return useSyncExternalStore(onMotionChange, () => !matchMedia(REDUCE).matches, () => false);
}

export function LakeScene() {
  const svg = useRef<SVGSVGElement>(null);
  const moving = useMotion();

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
          <linearGradient id="ls-warm" x1="0" y1="440" x2="0" y2="646" gradientUnits="userSpaceOnUse">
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
          <clipPath id="ls-massif">
            <path d={scene.massifOutline} />
          </clipPath>
          <linearGradient id="ls-fog" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={s.fogEdge} />
            <stop offset="0.55" className={s.fogCore} />
            <stop offset="1" className={s.fogEdge} />
          </linearGradient>
          <linearGradient id="ls-beam" x1="0" y1="-640" x2="0" y2="512" gradientUnits="userSpaceOnUse">
            <stop offset="0" className={s.beamTop} />
            <stop offset="0.75" className={s.beamMid} />
            <stop offset="1" className={s.beamLow} />
          </linearGradient>
          <linearGradient id="ls-beam-soft" x1="0" y1="-640" x2="0" y2="512" gradientUnits="userSpaceOnUse">
            <stop offset="0" className={s.beamEdge} />
            <stop offset="1" className={s.beamSoft} />
          </linearGradient>
          <radialGradient id="ls-orb-glow">
            <stop offset="0" stopColor="#bff8ff" stopOpacity="0.9" />
            <stop offset="1" stopColor="#bff8ff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ls-shallow" x1="0" y1={SHORE} x2="0" y2={SHORE + 22} gradientUnits="userSpaceOnUse">
            <stop offset="0" className={s.shallowTop} />
            <stop offset="1" className={s.shallowEnd} />
          </linearGradient>
          <clipPath id="ls-lake-clip">
            <rect x={X0} y={SHORE} width={X1 - X0} height={LAKE_END - SHORE} />
          </clipPath>
        </defs>

        <rect x={X0} y={TOP} width={X1 - X0} height={SHORE - TOP} fill="url(#ls-horizon)" />

        {/* Far range: hazy faceted peaks */}
        <g className={s.layer} style={vars({ "--depth": "-3px" })}>
          {scene.farPeaks.map((pk, i) => <Facets key={i} peak={pk} tone="far" />)}
        </g>
        <rect x={X0} y="470" width={X1 - X0} height="150" fill="url(#ls-fog)" className={s.fog} />

        {/* The great massif and the ridge behind the town, with meadows and pines on the massif's lower slopes */}
        <g className={s.layer} style={vars({ "--depth": "-4px" })}>
          {scene.mainPeaks.map((pk, i) => <Facets key={i} peak={pk} tone="main" />)}
          <g clipPath="url(#ls-massif)">
            <path d={scene.massifMeadow} className={s.meadow} />
            <path d={scene.massifPines.dark} className={s.pine} />
            <path d={scene.massifPines.lit} className={s.pineLit} />
          </g>
        </g>
        <rect x={X0} y="540" width={X1 - X0} height="110" fill="url(#ls-fog)" className={s.fog} />

        {/* Green foothills */}
        <g className={s.layer} style={vars({ "--depth": "-5px" })}>
          {scene.hills.map((pk, i) => <Facets key={i} peak={pk} tone="hill" />)}
          <path d={scene.midPines.dark} className={s.pine} />
          <path d={scene.midPines.lit} className={s.pineLit} />
        </g>
        <rect x={X0} y="600" width={X1 - X0} height="64" fill="url(#ls-fog)" className={s.fogLow} />

        <g className={s.layer} style={vars({ "--depth": "-8px" })}>
          <Shore />
          <Lake moving={moving} />
        </g>

        <g className={s.layer} style={vars({ "--depth": "-14px" })}>
          <Promenade />
        </g>
      </svg>
      <div className={s.veil} aria-hidden="true" />
    </>
  );
}
