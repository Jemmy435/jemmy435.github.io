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
| `site.ts` | Page title, nav, theme names (Pneuma and Ousia), footer, `showTodos` switch |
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

- **Light is Pneuma, dark is Ousia.** Both palettes are CSS variables at the top of `src/app/globals.css`.
- **Theme toggle** (`ThemeOrbs.tsx`, React + Tailwind): two planets in a diagonal balance, in their own column of the hero. The leading planet wears a slow vortex: gold light and twinkling sparkles in the light theme, violet light and crystal shards in the dark theme. Switching turns the pair 180° so the other planet leads, and its light shows on the lake below. The nav has a labelled button ("Light mode" / "Dark mode") with a miniature of the pair on the right.
- **Hero backdrop** (`LakeScene.tsx`, geometry in `src/lib/scene.ts`): a lake city at the foot of the mountains in flat layers: snow peaks and mist, a glass-vaulted palace with a dome, a hillside town with a clock tower set to the visitor's time and a radio mast, an observatory on a headland, a viaduct with a hydro channel and a pod line, a waterworks tower, reflections and a ferry on the lake, and a promenade with lamps, a tiered fountain and people. Day has a blue sky and white clouds; night has stars, lit windows and lamps, and fireflies. Layers drift a little with the pointer. Built from a fixed seed, so the server and browser draw the same picture. The scene scales with the width (1100–2000px) and the land runs on past the box for very wide screens.
- **Selected Work** (`WorkSection.tsx`): a hairline astrolabe (`Astrolabe.tsx`) whose inner ring turns with scroll (`ScrollSpin.tsx` sets `--spin`), cards with hairline borders and corner crosshairs, mono metrics that roll into place (`Odometer.tsx`), a hairline gauge (`Gauge.tsx`), and a glass conduit down the left margin that fills as you scroll (`HydroConduit.tsx`, wide screens only).
- **Newspaper tabs**: the security section prints as a broadsheet in `SecurityProgram.tsx`, with a day edition in light and a night edition in dark.
- **Fonts** (all SIL Open Font License, bundled in `src/fonts`): Plus Jakarta Sans for headings and body, JetBrains Mono for metrics, tags and the deploy log, Bodoni Moda for the name in the hero, UnifrakturMaguntia and Old Standard TT for the newspaper.
- **Reduced motion** is respected everywhere: the scene and astrolabe stand still, the vortex does not turn, the planets swap without animating, and counters show their values.

## Styling

Most components use CSS modules. Tailwind v4 is set up too (utilities only, no Preflight, so existing styles are untouched), and `dark:` follows the site toggle rather than the OS setting. `ThemeOrbs.tsx` and `HydroConduit.tsx` are written in Tailwind.
