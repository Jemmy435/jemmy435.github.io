import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { heroArt } from "@/content/art";
import type { ArtPair, ResolvedHeroArt, ResolvedPair } from "@/types/content";

/*
 * Build-time only (imported by server components): looks in public/art/ for
 * the files named in src/content/art.ts. Each URL carries a short content
 * hash so a replaced picture is never served stale from a cache.
 */

const DIR = path.join(process.cwd(), "public", "art");
const EXTS = [".avif", ".webp", ".png", ".jpg", ".jpeg", ".svg"];
const BASE = process.env.BASE_PATH ?? "";

function find(name?: string): string | null {
  if (!name) return null;
  const names = path.extname(name) ? [name] : EXTS.map((e) => name + e);
  for (const file of names) {
    const full = path.join(DIR, file);
    if (!fs.existsSync(full)) continue;
    const v = createHash("sha1").update(fs.readFileSync(full)).digest("hex").slice(0, 8);
    return `${BASE}/art/${encodeURIComponent(file)}?v=${v}`;
  }
  return null;
}

const pair = (p: ArtPair): ResolvedPair => ({ ousia: find(p.ousia), pneuma: find(p.pneuma) });

export function resolveHeroArt(): ResolvedHeroArt {
  const { backdrop, statue, vortex } = heroArt;
  return {
    backdrop: { ...pair(backdrop), focus: backdrop.focus ?? "60% 100%" },
    statue: {
      ...pair(statue),
      show: statue.show ?? true,
      height: statue.height ?? 380,
      includesBeam: statue.includesBeam ?? false,
      beamFrom: statue.beamFrom ?? 0.04,
      cliff: statue.cliff ?? true,
    },
    vortex: { ...pair(vortex), show: vortex.show ?? true },
  };
}
