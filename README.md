# Portfolio

Next.js 16 + TypeScript, exported as a static site for GitHub Pages.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static site in out/
npm run typecheck && npm run lint
```

## Edit content, not components

Every word on the page lives in typed objects in `src/content/`. The shapes are in `src/types/content.ts`, so a missing field is a type error.

| File | What it holds |
| --- | --- |
| `site.ts` | Page title, nav, theme names (Ousia and Pneuma), footer and fan-art credit, `showTodos` switch |
| `art.ts` | File names and placement for commissioned hero artwork (see below) |
| `profile.ts` | Name, location, summary, email, links, contact text |
| `pipeline.ts` | The "How I ship" demo: stages, tooltips, log lines |
| `projects.ts` | Project cards, including their diagrams and the failover walkthrough |
| `security.ts` | The four ISO 27001 areas, plus the newspaper masthead (`gazette`) |
| `experience.ts` | Timeline |
| `skills.ts` | Skill groups and levels |

### Placeholders

Values you still need to fill in are wrapped in `todo(...)` and shown with a gold highlight:

```bash
grep -rn "todo(" src/content
```

Replace each `todo("...")` with a plain string. When they're all done, set `showTodos: false` in `site.ts`.

### Diagrams are data

A diagram is a list of rows. Each row is a `flow` (nodes joined by pipes), `steps` (numbered) or `chips`:

```ts
{
  kind: "flow",
  label: "Deploy path",
  items: [
    { title: "GitHub", text: "Source code" },
    { title: "Jenkins", text: "Builds the image", pill: { label: "VPN only", tone: "private" } },
    { nodes: [{ title: "SSH" }, { title: "ELK logging" }] }, // a stacked column
  ],
}
```

## Structure

```
src/
  app/           layout, page, global styles and theme tokens
  components/    one component per section, each with its own CSS module
  content/       all text and data
  lib/todo.ts    placeholder helpers
  types/         content model
```

## Deploy

1. Push to a repo named `<your-username>.github.io` (or any repo name).
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main`. `.github/workflows/deploy.yml` type-checks, lints, builds and deploys. It sets the base path for project repos automatically.

## Theme

- **Ousia and Pneuma.** Ousia (night, `data-theme="dark"`) is the default; Pneuma (day, `data-theme="light"`) is a click away. A saved choice wins on the next visit. Page palettes are CSS variables at the top of `src/app/globals.css`; the hero's own palette (sky, stone, water, beam, vortex) is at the top of `src/components/Hero.module.css`. Every colour fades over 600ms when the theme flips.
- **Theme switches**: the pill at the right of the nav (crescent and "Ousia", or sun and "Pneuma"), and the energy vortex beside the statue.
- **Hero** (`Hero.tsx`):
  - `HeroScene.tsx` (geometry in `src/lib/fontaine.ts`): an original Belle Époque river city under snow-capped mountains. A round tower, a clock tower set to the visitor's time, a domed pavilion with a fan window, a glass-vaulted hall, a domed gallery with a fountain, a stone embankment, an arch bridge with lamps and the river. By night: midnight navy, twinkling stars, moonlit snow, amber windows and lamp reflections. By day: a clear sky warming to gold at the horizon, sunlit stone and a turquoise river.
  - `Monument.tsx` (geometry in `src/lib/monument.ts`) and `Vortex.tsx`: the grassy cliff at the left, a stone pedestal with a gilded armillary sphere, the beam it sends into the sky (indigo by night, pale gold and cyan-white by day, narrowing to a point and fading as it rises, with a slow pulse), and the vortex (violet around a black core by night, champagne gold around a white star by day) that turns slowly and sheds motes of light.
  - Layers drift a little with the pointer. Built from a fixed seed, so the server and browser draw the same picture.
  - Kept light to run: the river's shimmer is three still drawings crossfaded by the compositor, stars twinkle in a few groups, and every hero animation pauses while the hero is scrolled out of view.

### Commissioned artwork

Each part of the hero can be replaced by a picture, one per theme. Put the files in `public/art/` with these names and push (the build picks them up; any slot without a file keeps the drawn version):

| File | What it replaces | Notes |
| --- | --- | --- |
| `backdrop-ousia` / `backdrop-pneuma` | The whole landscape, sky to river | 16:9 or wider, at least 2400px wide. No statue or text in it. |
| `statue-ousia` / `statue-pneuma` | The pedestal and sphere | Transparent background, base touching the bottom edge. The cliff stays under it. |
| `vortex-ousia` / `vortex-pneuma` | The drawn vortex | Square, transparent, vortex centred. It turns slowly, so keep it round. |

Any of `.avif`, `.webp`, `.png`, `.jpg` or `.svg` works. Transparent images need real transparency: a grey checkerboard painted into the picture will show. Settings in `src/content/art.ts`:

- `backdrop.focus`: which part of the painting stays in view when the screen crops it (CSS `object-position`).
- `statue.height`: the statue's height in scene units (the scene is 1600 wide; 380 is about the drawn pedestal).
- `statue.includesBeam`: `true` if your statue picture has its own beam of light; the drawn one is left out.
- `statue.beamFrom`: where the drawn beam starts, as a fraction of the picture's height from the top.
- `statue.cliff`: `false` leaves out the drawn cliff under your statue; `show: false` hides the statue entirely (for a backdrop that already has one).

- **Selected Work** (`WorkSection.tsx`): three hairline gears turning slowly behind the heading (`GearTrain.tsx`), cards with hairline borders and corner crosshairs, mono metrics that roll into place (`Odometer.tsx`), a hairline gauge (`Gauge.tsx`).
- **Scroll conduit** (`ScrollConduit.tsx`, gear shapes in `src/lib/gear.ts`): a brass pipe down the left margin that fills with gold (Pneuma) or violet (Ousia) energy as you read. Each section title has a pair of meshed gears that turn with scroll, pulse when the energy arrives, then keep turning slowly. Wide screens only.
- **Certifications** (`Certifications.tsx`, content in `src/content/certifications.ts`): two featured credentials as medals, the rest as lists, and an award.
- **Newspaper tabs**: the security section prints as a broadsheet in `SecurityProgram.tsx`, with a day edition for Pneuma and a night edition for Ousia.
- **Fonts** (all SIL Open Font License, bundled in `src/fonts`): Playfair Display for the name in the hero, Plus Jakarta Sans for headings and body, JetBrains Mono for metrics, tags and the deploy log, Libre Baskerville Bold for the newspaper headlines, UnifrakturMaguntia and Old Standard TT for the newspaper.
- **Reduced motion** is respected everywhere: the scene and gears stand still, the vortex does not turn, the beam does not pulse, no motes rise, and counters show their values. Theme colours still fade.
- **Credit**: the footer notes that the artwork and the Ousia/Pneuma motif are fan-made, inspired by Genshin Impact by HoYoverse (`fanNote` in `site.ts`).

## Styling

Components use CSS modules. Tailwind v4 is set up too (utilities only, no Preflight, so existing styles are untouched), and `dark:` follows the site toggle (Ousia) rather than the OS setting.
