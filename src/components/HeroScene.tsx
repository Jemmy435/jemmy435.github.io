"use client";

import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { H, QUAY, W, WATER, X0, X1, scene, type Bldg, type Mountain } from "@/lib/fontaine";
import type { ResolvedHeroArt } from "@/types/content";
import s from "./HeroScene.module.css";

/*
 * The hero's landscape, behind everything else: sky, mountains, the river city,
 * the bridge and the river. Colours come from the theme variables set on the
 * hero (Ousia by night, Pneuma by day) and fade over 600ms when the theme flips.
 * A commissioned painting, when there is one in public/art/, replaces it.
 */

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Four-point star centred on (x, y). */
const star4 = (x: number, y: number, r: number, k = 0.2) => {
  const w = r * k;
  return `M${x} ${y - r} L${x + w} ${y - w} L${x + r} ${y} L${x + w} ${y + w} L${x} ${y + r} L${x - w} ${y + w} L${x - r} ${y} L${x - w} ${y - w} Z`;
};

/**
 * Split twinkling things into a few groups that pulse out of step. Animating five
 * groups instead of hundreds of single shapes keeps the browser's work per frame small.
 */
function phases<T>(list: T[], n: number, dur: number, step: number) {
  const out = Array.from({ length: n }, (_, k) => ({ items: [] as T[], dur: `${(dur + k * step).toFixed(1)}s`, delay: `${(-k * dur / n).toFixed(1)}s` }));
  list.forEach((x, i) => out[i % n]?.items.push(x));
  return out;
}
const STARS = phases(scene.stars, 5, 3.4, 0.9);
/** The river lights in three sets; each set is a still drawing and the sets crossfade (see .river). */
const RIVER_SETS = [0, 1, 2].map((k) => ({
  ripples: scene.shimmer.filter((_, i) => i % 3 === k),
  glints: scene.reflections.filter((_, i) => i % 3 === k),
}));
/** The strip of the scene the river lights are drawn in: from just above the water to the bottom. */
const RIVER_TOP = WATER - 6;

function Range({ list, tone }: { list: Mountain[]; tone: "far" | "main" }) {
  return (
    <g className={s[tone]}>
      {list.map((m, i) => (
        <g key={i}>
          <path d={m.lit} className={s.mLit} />
          <path d={m.shade} className={s.mShade} />
          <path d={m.deep} className={s.mDeep} />
          {m.snowLit && <path d={m.snowLit} className={s.snowLit} />}
          {m.snowShade && <path d={m.snowShade} className={s.snowShade} />}
        </g>
      ))}
    </g>
  );
}

function Building({ b }: { b: Bldg }) {
  const layers: Array<[keyof Bldg, string | undefined]> = [
    ["walls", s.stone], ["hi", s.stoneHi], ["shade", s.stoneSh], ["roof", s.slate], ["dome", s.dome], ["domeLit", s.domeLit],
    ["glass", s.glass], ["glow", s.glow], ["frame", s.frame], ["trim", s.trim],
  ];
  return <g>{layers.map(([k, cls]) => (b[k] ? <path key={k} d={b[k]} className={cls} /> : null))}</g>;
}

/** A street lamp: iron post, a glass lantern under a cap, and its halo at night. */
function Lamp({ x, y, h, r }: { x: number; y: number; h: number; r: number }) {
  const top = y - h;
  return (
    <g>
      <circle cx={x} cy={top - r} r={r * 4.2} fill="url(#hs-halo)" className={s.halo} />
      <path d={`M${x} ${y} V${top} M${x - r * 0.7} ${y} H${x + r * 0.7}`} className={s.post} />
      <path d={`M${x - r * 0.62} ${top} H${x + r * 0.62} L${x + r * 0.78} ${top - r * 1.7} H${x - r * 0.78} Z`} className={s.lamp} />
      <path d={`M${x - r * 0.95} ${top - r * 1.7} L${x} ${top - r * 2.5} L${x + r * 0.95} ${top - r * 1.7} Z`} className={s.ironFill} />
    </g>
  );
}

function Sky() {
  return (
    <svg className={`${s.sky} ${s.paint}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <g className={s.stars}>
        {STARS.map((g, k) => (
          <g key={k} className={s.twinkle} style={vars({ "--dur": g.dur, "--delay": g.delay })}>
            {g.items.map((st, i) => <circle key={i} cx={st.x} cy={st.y} r={st.r} />)}
          </g>
        ))}
      </g>
      <g className={s.sparkles}>
        {scene.sparkles.map((sp, i) => (
          <path key={i} d={star4(sp.x, sp.y, sp.r)} style={vars({ "--dur": `${sp.dur}s`, "--delay": `${sp.delay}s` })} />
        ))}
      </g>
      <g>
        {scene.clouds.map((c, i) => (
          <g key={i} transform={`translate(${c.x} ${c.y})`}>
            <g className={s.drift} style={vars({ "--drift": `${c.drift}px`, "--dur": `${c.dur}s` })}>
              <path d={c.light} className={s.cloudLight} />
              <path d={c.shade} className={s.cloudShade} />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}

function Landscape({ svg }: { svg: RefObject<SVGSVGElement | null> }) {
  const { embankment: e, fountain: f, clock } = scene;
  return (
    <svg ref={svg} className={`${s.land} ${s.paint}`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hs-fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={s.fogEdge} />
          <stop offset="0.55" className={s.fogCore} />
          <stop offset="1" className={s.fogEdge} />
        </linearGradient>
        <linearGradient id="hs-river" x1="0" y1={WATER} x2="0" y2={H} gradientUnits="userSpaceOnUse">
          <stop offset="0" className={s.riverHi} />
          <stop offset="1" className={s.riverLo} />
        </linearGradient>
        <radialGradient id="hs-halo">
          <stop offset="0" className={s.haloIn} />
          <stop offset="1" className={s.haloOut} />
        </radialGradient>
      </defs>

      {/* Far range, hazy */}
      <g className={s.layer} style={vars({ "--depth": "-3px" })}>
        <Range list={scene.farRange} tone="far" />
      </g>
      <rect x={X0} y="560" width={X1 - X0} height="150" fill="url(#hs-fog)" className={s.fog} />

      {/* The great mountains with their snow caps */}
      <g className={s.layer} style={vars({ "--depth": "-4px" })}>
        <Range list={scene.main} tone="main" />
      </g>
      <rect x={X0} y="610" width={X1 - X0} height="110" fill="url(#hs-fog)" className={s.fog} />

      {/* Forested hills */}
      <g className={s.layer} style={vars({ "--depth": "-5px" })}>
        <path d={scene.hills} className={s.hills} />
        <path d={scene.hillPines.dark} className={s.pine} />
        <path d={scene.hillPines.lit} className={s.pineLit} />
      </g>
      <rect x={X0} y="652" width={X1 - X0} height="60" fill="url(#hs-fog)" className={s.fogLow} />

      {/* The city on its quay */}
      <g className={s.layer} style={vars({ "--depth": "-7px" })}>
        <path d={scene.farCity.walls} className={s.farCity} />
        <path d={scene.farCity.lit} className={s.farCityLit} />
        {scene.city.map((bl, i) => <Building key={i} b={bl} />)}
        <path d={scene.awning[0]} className={s.awningA} />
        <path d={scene.awning[1]} className={s.awningB} />
        <circle cx={clock.cx} cy={clock.cy} r={clock.r * 2.6} fill="url(#hs-halo)" className={s.halo} />
        <circle cx={clock.cx} cy={clock.cy} r={clock.r} className={s.clockFace} />
        <line data-hand="h" x1={clock.cx} y1={clock.cy} x2={clock.cx} y2={clock.cy - 5.5} className={s.hand} transform={`rotate(300 ${clock.cx} ${clock.cy})`} />
        <line data-hand="m" x1={clock.cx} y1={clock.cy} x2={clock.cx} y2={clock.cy - 8} className={s.hand} transform={`rotate(60 ${clock.cx} ${clock.cy})`} />
        <path d={scene.cypress.dark} className={s.cypress} />
        <path d={scene.cypress.lit} className={s.cypressLit} />
        <circle cx="1405" cy={QUAY - 22} r="26" fill="url(#hs-halo)" className={s.fountainGlow} />
        <path d={f.stone} className={s.stoneHiFill} />
        <path d={f.jets} className={s.jet} />
        {scene.lamps.map((l) => <Lamp key={l.x} x={l.x} y={l.y} h={30} r={3.4} />)}
        <path d={e.coping} className={s.coping} />
        <path d={e.wall} className={s.embank} />
        <path d={e.courses} className={s.courses} />
        <path d={e.niches} className={s.niche} />
      </g>

      {/* The river */}
      <g className={s.layer} style={vars({ "--depth": "-9px" })}>
        <rect x={X0} y={WATER} width={X1 - X0} height={H - WATER} fill="url(#hs-river)" />
      </g>
    </svg>
  );
}

/**
 * Ripples and lamp reflections on the river: three still drawings of the strip of
 * water, crossfaded by the browser's compositor, so the shimmer costs no repainting.
 */
function RiverLights() {
  return (
    <>
      {RIVER_SETS.map((set, k) => (
        <svg key={k} className={`${s.river} ${s.paint}`} data-set={k} viewBox={`0 ${RIVER_TOP} ${W} ${H - RIVER_TOP}`} aria-hidden="true" focusable="false">
          <g className={s.layer} style={vars({ "--depth": "-9px" })}>
            <g className={s.shimmer}>
              {set.ripples.map((d, i) => <path key={i} d={`M${d.x} ${d.y} h${d.w}`} />)}
            </g>
            <g className={s.glints}>
              {set.glints.map((d, i) => <path key={i} d={`M${d.x} ${d.y} h${d.w}`} />)}
            </g>
          </g>
        </svg>
      ))}
    </>
  );
}

/** The bridge and the near bank, in front of the river lights. */
function Foreground() {
  const b = scene.bridge;
  return (
    <svg className={`${s.land} ${s.paint}`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <g className={s.layer} style={vars({ "--depth": "-9px" })}>
        <path d={b.body} className={s.bridge} />
        <path d={b.openings} className={s.under} />
        <path d={b.rings} className={s.rings} />
        <path d={b.cutwaters} className={s.bridgeSh} />
        <path d={b.parapet} className={s.parapet} />
        <path d={b.coping} className={s.copingLine} />
        <path d={b.fascia} className={s.fascia} />
        {b.lamps.map((l) => <Lamp key={l.x} x={l.x} y={l.y} h={l.h} r={l.r} />)}
      </g>
      <g className={s.layer} style={vars({ "--depth": "-10px" })}>
        <path d={scene.nearBank} className={s.bank} />
      </g>
    </svg>
  );
}

/** Commissioned paintings, one per theme; each covers the built-in landscape in its own theme. */
function Paintings({ art }: { art: ResolvedHeroArt["backdrop"] }) {
  return (
    <div className={s.paintings} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export: the files are served as they are */}
      {art.ousia && <img src={art.ousia} alt="" className={`${s.painting} ${s.forOusia}`} style={{ objectPosition: art.focus }} decoding="async" fetchPriority="high" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {art.pneuma && <img src={art.pneuma} alt="" className={`${s.painting} ${s.forPneuma}`} style={{ objectPosition: art.focus }} decoding="async" />}
    </div>
  );
}

export function HeroScene({ art }: { art: ResolvedHeroArt["backdrop"] }) {
  const svg = useRef<SVGSVGElement>(null);
  const painted = !!(art.ousia && art.pneuma);

  // The tower clock shows the visitor's local time
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const { cx, cy } = scene.clock;
    const set = () => {
      const now = new Date();
      const m = now.getMinutes();
      const h = (now.getHours() % 12) + m / 60;
      el.querySelector('[data-hand="h"]')?.setAttribute("transform", `rotate(${(h * 30).toFixed(1)} ${cx} ${cy})`);
      el.querySelector('[data-hand="m"]')?.setAttribute("transform", `rotate(${m * 6} ${cx} ${cy})`);
    };
    set();
    const id = setInterval(set, 20_000);
    return () => clearInterval(id);
  }, [painted]);

  // Everything in the hero stands still while it is scrolled out of view
  useEffect(() => {
    const host = document.getElementById("hero");
    if (!host) return;
    const io = new IntersectionObserver(([e]) => {
      if (e) host.toggleAttribute("data-idle", !e.isIntersecting);
    });
    io.observe(host);
    return () => io.disconnect();
  }, []);

  // Layers drift a little with the pointer
  useEffect(() => {
    const host = document.getElementById("hero");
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
    <div className={s.scene} aria-hidden="true">
      {!painted && (
        <>
          <div className={s.sun} />
          <Sky />
          <Landscape svg={svg} />
          <RiverLights />
          <Foreground />
        </>
      )}
      {(art.ousia || art.pneuma) && <Paintings art={art} />}
    </div>
  );
}
