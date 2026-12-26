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
  const full = names.map((f) => path.join(DIR, f)).find((f) => fs.existsSync(f));
  if (!full) return null;
  const v = createHash("sha1").update(fs.readFileSync(full)).digest("hex").slice(0, 8);
  return `${BASE}/art/${encodeURIComponent(path.basename(full))}?v=${v}`;
}

/** A texture that ships with the site (public/orb/, cut from concept art by scripts/cut-ousia.py and cut-pneuma.py). */
function builtin(file: string): string {
  const full = path.join(process.cwd(), "public", "orb", file);
  const v = createHash("sha1").update(fs.readFileSync(full)).digest("hex").slice(0, 8);
  return `${BASE}/orb/${file}?v=${v}`;
}

const pair = (p: ArtPair): ResolvedPair => ({ ousia: find(p.ousia), pneuma: find(p.pneuma) });

export function resolveHeroArt(): ResolvedHeroArt {
  const { backdrop, vortex } = heroArt;
  return {
    backdrop: { ...pair(backdrop), focus: backdrop.focus ?? "50% 50%" },
    orb: {
      ousia: find(vortex.ousia) ?? builtin("ousia.webp"),
      ousiaHaze: builtin("ousia-haze.webp"),
      ousiaCore: builtin("ousia-core.webp"),
      ousiaFlow: builtin("ousia-flow.webp"),
      pneuma: find(vortex.pneuma) ?? builtin("pneuma.webp"),
      pneumaHaze: builtin("pneuma-haze.webp"),
      pneumaCore: builtin("pneuma-core.webp"),
      pneumaFlow: builtin("pneuma-flow.webp"),
    },
  };
}
