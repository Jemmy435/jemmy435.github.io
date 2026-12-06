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
| `art.ts` | File names for optional hero artwork (see below) |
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

- **Ousia and Pneuma.** Ousia (night, `data-theme="dark"`) is the default; Pneuma (day, `data-theme="light"`) is a click away. A saved choice wins on the next visit. Page palettes are CSS variables at the top of `src/app/globals.css`; the hero's own palette (sky, wisps, cloud sea, motes, text) is at the top of `src/components/Hero.module.css`. Every colour fades over 600ms when the theme flips.
- **Theme switches**: the pill at the right of the nav (crescent and "Ousia", or sun and "Pneuma"), and the pair of orbs in the hero.
- **Hero** (`Hero.tsx`): the name and intro on the left, the Ousia and Pneuma orbs on the right.
  - `ThemeOrbs.tsx` (vortex art in `Vortex.tsx`): the two orbs set like a "69". Ousia is a violet vortex round a black core, Pneuma a champagne-gold vortex round a white star. Each trails a tail round the other. The orb for the current theme leads, high on the right; switching turns the pair half a turn so they trade places, and the figure looks the same either way up.
  - `HeroScene.tsx` (geometry in `src/lib/sky.ts`): a simple sky for each theme. Ousia: midnight navy, a still star field with a few stars and sparkles that twinkle, faint violet nebula. Pneuma: a clear blue sky warming to gold low on the left, soft white wisps. Both: a sea of soft cloud along the bottom and motes of light drifting up.
  - Everything that moves runs on the compositor (transforms and opacity of small elements), and the hero holds still while it is scrolled out of view.

### Commissioned artwork

The drawn sky and orbs can be replaced by pictures, one per theme. Put the files in `public/art/` with these names and push (the build picks them up; a slot without a file keeps the drawn version):

| File | What it replaces | Notes |
| --- | --- | --- |
| `backdrop-ousia` / `backdrop-pneuma` | The drawn sky | 16:9 or wider, at least 2400px wide, nothing important near the edges. |
| `vortex-ousia` / `vortex-pneuma` | The drawn orbs | Square, transparent, centred. They turn slowly, so keep them round. |

Any of `.avif`, `.webp`, `.png`, `.jpg` or `.svg` works. Transparent pictures need real transparency: a grey checkerboard painted into the picture will show. `backdrop.focus` in `src/content/art.ts` sets which part of a painting stays in view when the screen crops it (CSS `object-position`).

- **Selected Work** (`WorkSection.tsx`): three hairline gears turning slowly behind the heading (`GearTrain.tsx`), cards with hairline borders and corner crosshairs, mono metrics that roll into place (`Odometer.tsx`), a hairline gauge (`Gauge.tsx`).
- **Scroll conduit** (`ScrollConduit.tsx`, gear shapes in `src/lib/gear.ts`): a brass pipe down the left margin that fills with gold (Pneuma) or violet (Ousia) energy as you read. Each section title has a pair of meshed gears that turn with scroll, pulse when the energy arrives, then keep turning slowly. Wide screens only.
- **Certifications** (`Certifications.tsx`, content in `src/content/certifications.ts`): two featured credentials as medals, the rest as lists, and an award.
- **Newspaper tabs**: the security section prints as a broadsheet in `SecurityProgram.tsx`, with a day edition for Pneuma and a night edition for Ousia.
- **Fonts** (all SIL Open Font License, bundled in `src/fonts`): Playfair Display for the name in the hero, Plus Jakarta Sans for headings and body, JetBrains Mono for metrics, tags and the deploy log, Libre Baskerville Bold for the newspaper headlines, UnifrakturMaguntia and Old Standard TT for the newspaper.
- **Reduced motion** is respected everywhere: the sky and gears stand still, the orbs do not turn and swap places without turning, no motes rise, and counters show their values. Theme colours still fade.
- **Credit**: the footer notes that the artwork and the Ousia/Pneuma motif are fan-made, inspired by Genshin Impact by HoYoverse (`fanNote` in `site.ts`).

## Styling

Components use CSS modules. Tailwind v4 is set up too (utilities only, no Preflight, so existing styles are untouched), and `dark:` follows the site toggle (Ousia) rather than the OS setting.
