"use client";

import type { CSSProperties } from "react";
import { BOTTOM, CORE, monument } from "@/lib/monument";
import { setTheme, useTheme } from "@/lib/theme";
import { site } from "@/content/site";
import type { ResolvedHeroArt } from "@/types/content";
import { VortexArt } from "./Vortex";
import s from "./Monument.module.css";

/*
 * The foreground on the left of the hero, beside the text: a grassy cliff, the
 * statue on it, the beam of light it sends into the sky, the energy vortex,
 * and the motes of light drifting about them.
 *
 * Layers, back to front: cliff and pedestal, beam, the armillary crown, the
 * vortex (also a theme switch), motes. A commissioned statue picture takes the
 * pedestal's place in its theme; the cliff stays unless the config says not.
 */

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Fixed pseudo-random numbers so the server and the browser place the motes alike. */
function seq(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}
const r = seq(77);
const f = (v: number) => Math.round(v * 100) / 100;
/** Motes rising off the vortex: start across its lower half, drift up and sideways. */
const MOTES = Array.from({ length: 16 }, () => ({ x: f(22 + r() * 56), y: f(48 + r() * 30), dx: f((r() - 0.5) * 60), rise: f(110 + r() * 120), s: f(2 + r() * 3.2), dur: f(5 + r() * 5), delay: f(-r() * 10) }));
/** Specks of light climbing the beam. */
const SPECKS = Array.from({ length: 7 }, () => ({ x: f(38 + r() * 24), s: f(2 + r() * 2), rise: f(260 + r() * 260), dur: f(5 + r() * 4), delay: f(-r() * 9) }));
/** Fireflies by night, drifting pollen by day, across the lower part of the hero. */
const FLIES = Array.from({ length: 18 }, () => ({ x: f(r() * 100), y: f(4 + r() * 46), s: f(2 + r() * 2.6), dur: f(6 + r() * 7), delay: f(-r() * 12), dx: f((r() - 0.5) * 40), dy: f(-10 - r() * 30) }));

function Cliff() {
  const c = monument.cliff;
  return (
    <>
      <path d={c.grass} className={s.grass} />
      <path d={c.shade} className={s.grassSh} />
      <path d={c.rim} className={s.grassHi} />
      <path d={c.tufts} className={s.grassHi} />
      <path d={c.rocks} className={s.rock} />
      <path d={c.rocksLit} className={s.rockLit} />
    </>
  );
}

/** The stone pedestal; the sphere on top of it is drawn separately so the beam can pass behind its rings. */
function Pedestal() {
  const p = monument.pedestal;
  const [s1, s2] = p.stack;
  return (
    <g>
      <defs>
        <linearGradient id="mn-side" x1="-66" y1="0" x2="66" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" className={s.pedStopHi} />
          <stop offset="0.38" className={s.pedStop} />
          <stop offset="0.78" className={s.pedStopSh} />
          <stop offset="1" className={s.pedStopDeep} />
        </linearGradient>
      </defs>
      <ellipse cx="2" cy="8" rx="84" ry="13" className={s.footShadow} />
      {s1 && <path d={s1.side} fill="url(#mn-side)" className={s.pedEdge} />}
      {s1 && <path d={s1.top} className={s.pedTop} />}
      {s2 && <path d={s2.side} fill="url(#mn-side)" className={s.pedEdge} />}
      {s2 && <path d={s2.top} className={s.pedTop} />}
      <path d={p.column} fill="url(#mn-side)" className={s.pedEdge} />
      <path d={p.panel} className={s.pedPanel} />
      <path d={p.emblem} className={s.pedGlow} />
      <path d={p.emblemCore} className={s.pedCore} />
      <path d={p.glowBand} className={s.pedGlow} />
      <path d={p.collar} className={s.pedTop} />
      <path d={p.capital} fill="url(#mn-side)" className={s.pedEdge} />
      <path d={p.plate.side} fill="url(#mn-side)" className={s.pedEdge} />
      <path d={p.plate.top} className={s.pedTop} />
      <path d={p.stem} fill="url(#mn-side)" />
      <path d={p.cap.side} fill="url(#mn-side)" />
      <path d={p.cap.top} className={s.pedTop} />
    </g>
  );
}

/** The gilded armillary sphere with its glowing core; two meridian rings turn slowly. */
function Crown() {
  const { r: R } = monument.pedestal.sphere;
  return (
    <svg className={s.crown} viewBox="-60 -60 120 120" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="mn-core">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" className={s.coreMid} />
          <stop offset="1" className={s.coreEdge} />
        </radialGradient>
      </defs>
      <g className={s.rings}>
        <circle r={R} />
        <ellipse rx={R} ry={R * 0.29} transform="rotate(-16)" />
        <ellipse rx={R} ry={R * 0.29} transform="rotate(30)" />
        <ellipse rx={R * 0.34} ry={R} className={s.meridianA} />
        <ellipse rx={R * 0.34} ry={R} className={s.meridianB} />
        <path d={`M-8 ${-R - 8} L8 ${R + 2}`} />
      </g>
      <circle r="12" fill="url(#mn-core)" />
      <path d={monument.pedestal.star} transform={`translate(0 ${-CORE[1]})`} className={s.finial} />
    </svg>
  );
}

/** The beam: three tapering layers, wide and bright at the sphere, fading to a sharp point at the top of the sky. */
function Beam() {
  return (
    <div className={s.beam} aria-hidden="true">
      <i className={s.beamGlow} />
      <i className={s.beamBody} />
      <i className={s.beamCore} />
      {SPECKS.map((p, i) => (
        <i key={i} className={s.speck} style={vars({ left: `${p.x}%`, "--s": p.s, "--rise": p.rise, "--dur": `${p.dur}s`, "--delay": `${p.delay}s` })} />
      ))}
    </div>
  );
}

/** How far above the bottom of the hero the beam starts, in scene units; null when the picture brings its own beam. */
function beamBase(src: string | null, st: ResolvedHeroArt["statue"]): number | null {
  if (!src) return BOTTOM - CORE[1];
  if (st.includesBeam) return null;
  return BOTTOM - 6 + st.height * (1 - st.beamFrom);
}

export function Monument({ art }: { art: ResolvedHeroArt }) {
  const ousia = useTheme() !== "light";
  const { statue, vortex } = art;
  const next = ousia ? site.themes.light : site.themes.dark;
  const baseO = beamBase(statue.ousia, statue);
  const baseP = beamBase(statue.pneuma, statue);

  return (
    <div
      className={s.monument}
      style={vars({
        "--beam-o": baseO ?? 0,
        "--beam-p": baseP ?? 0,
        "--beam-on-o": baseO === null ? 0 : 1,
        "--beam-on-p": baseP === null ? 0 : 1,
        "--statue-h": statue.height,
      })}
    >
      {statue.show && (
        <>
          {statue.cliff || !(statue.ousia || statue.pneuma) ? (
            <svg className={s.cliff} viewBox="-700 -400 1400 540" aria-hidden="true" focusable="false">
              <Cliff />
              <g className={`${statue.ousia ? s.hideOusia : ""} ${statue.pneuma ? s.hidePneuma : ""}`}>
                <Pedestal />
              </g>
            </svg>
          ) : null}
          <Beam />
          {!(statue.ousia && statue.pneuma) && (
            <div className={`${s.crownWrap} ${statue.ousia ? s.hideOusia : ""} ${statue.pneuma ? s.hidePneuma : ""}`}>
              <i className={s.bloom} />
              <Crown />
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
          {statue.ousia && <img src={statue.ousia} alt="" className={`${s.statueImg} ${s.forOusia}`} decoding="async" fetchPriority="high" />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {statue.pneuma && <img src={statue.pneuma} alt="" className={`${s.statueImg} ${s.forPneuma}`} decoding="async" />}
        </>
      )}

      {vortex.show && (
        <>
          <button
            type="button"
            role="switch"
            aria-checked={ousia}
            aria-label={`${site.themes.dark.name} mode`}
            title={`Switch to ${next.name}`}
            className={s.vortex}
            onClick={() => setTheme(ousia ? "light" : "dark")}
          >
            <span className={s.vxTurn}>
              <VortexArt art={vortex} />
            </span>
          </button>
          <div className={s.motes} aria-hidden="true">
            {MOTES.map((m, i) => (
              <i key={i} className={s.mote} style={vars({ left: `${m.x}%`, top: `${m.y}%`, "--s": m.s, "--dx": m.dx, "--rise": m.rise, "--dur": `${m.dur}s`, "--delay": `${m.delay}s` })} />
            ))}
          </div>
        </>
      )}

      <div className={s.flies} aria-hidden="true">
        {FLIES.map((m, i) => (
          <i key={i} className={s.fly} style={vars({ left: `${m.x}%`, bottom: `${m.y}%`, "--s": m.s, "--dx": m.dx, "--dy": m.dy, "--dur": `${m.dur}s`, "--delay": `${m.delay}s` })} />
        ))}
      </div>
    </div>
  );
}
