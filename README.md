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
- **Hero backdrop** (`LakeScene.tsx`, geometry in `src/lib/scene.ts`): a lake city in a faceted, low-poly style: rows of flat-shaded peaks with icy highlights and snow, fog in the valleys, green foothills and pines, angular two-tone clouds, an original Art Deco civic hall in cream with navy roofs, teal glass and lit fountain jets, cream blocks with navy mansards and blue domes on a green hill, a clock tower set to the visitor's time, an iron radio mast, a monument on the headland whose armillary sphere sends a blade of blue light that narrows and fades into the sky, a curved bridge carrying a teal waterway with a tram running along it, a small island with a tree, a deep blue lake with reflections and a ferry, and a promenade with ornate lamps, candelabra, lavender, a fountain and people. Night turns the scene deep blue with stars, lit windows and lamps, a bright beam and fireflies. Layers drift a little with the pointer. Built from a fixed seed, so the server and browser draw the same picture. The scene scales with the width (1100–2000px) and the land runs on past the box for very wide screens.
- **Selected Work** (`WorkSection.tsx`): three hairline gears turning slowly behind the heading (`GearTrain.tsx`), cards with hairline borders and corner crosshairs, mono metrics that roll into place (`Odometer.tsx`), a hairline gauge (`Gauge.tsx`).
- **Scroll conduit** (`ScrollConduit.tsx`, gear shapes in `src/lib/gear.ts`): a brass pipe down the left margin that fills with gold (light) or violet (dark) energy as you read. Each section title has a pair of meshed gears that turn with scroll, pulse when the energy arrives, then keep turning slowly. Wide screens only.
- **Certifications** (`Certifications.tsx`, content in `src/content/certifications.ts`): two featured credentials as medals, the rest as lists, and an award.
- **Newspaper tabs**: the security section prints as a broadsheet in `SecurityProgram.tsx`, with a day edition in light and a night edition in dark.
- **Fonts** (all SIL Open Font License, bundled in `src/fonts`): Plus Jakarta Sans for headings and body, JetBrains Mono for metrics, tags and the deploy log, Libre Baskerville Bold for the name in the hero, the nav badge and the newspaper headlines, UnifrakturMaguntia and Old Standard TT for the newspaper.
- **Reduced motion** is respected everywhere: the scene and gears stand still, the vortex does not turn, the planets swap without animating, and counters show their values.

## Styling

Most components use CSS modules. Tailwind v4 is set up too (utilities only, no Preflight, so existing styles are untouched), and `dark:` follows the site toggle rather than the OS setting. `ThemeOrbs.tsx` is written in Tailwind.
