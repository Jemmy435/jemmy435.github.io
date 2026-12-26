# How the site is made

For whoever changes it. What the portfolio shows is in the [README](../README.md).

Next.js 16 + TypeScript, exported as a static site for GitHub Pages. The pictures in the README are screenshots, kept next to this file. Take new ones when the top of the page or the first diagram changes.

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
| `projects.ts` | Project cards, in the order they are shown |
| `security.ts` | The Annex Gazette: its sections and masthead. It counts the Annex A controls itself, each one once. Keep it general: no names, exact settings, results or current state of an organization, in the diagrams too |
| `diagrams/` | One file per architecture diagram |
| `experience.ts` | Timeline |
| `skills.ts` | Skill groups and levels |

### Placeholders

Values you still need to fill in are wrapped in `todo(...)` and shown with a gold highlight:

```bash
grep -rn "todo(" src/content
```

Replace each `todo("...")` with a plain string. When they're all done, set `showTodos: false` in `site.ts`.

### Diagrams are data

A diagram names its services, the zones around them and the pipes between them. Then it is drawn twice, `wide` for desktops and `tall` for phones, with coordinates in drawing units (about one pixel at full size):

```ts
export const signatures: Arch = {
  nodes: { entra: { logo: "entra", name: "Entra ID", note: "names, titles, phones" }, runbook: { logo: "automation", name: "Azure Automation", core: true } },
  zones: { azure: { title: "Azure", logo: "azure" } },
  pipes: { profiles: { step: 1, label: "profiles" } },
  wide: {
    size: [980, 472],
    nodes: { entra: [112, 82], runbook: [330, 354] },       // centre of each logo
    zones: { azure: [0, 266, 716, 206] },                   // x, y, width, height
    pipes: { profiles: "entra.b y236 runbook.t-16 @0.5" },  // from Entra's bottom, down to y 236, into the runbook's top, 16 to the left; number halfway
  },
  tall: { /* the same system, stacked */ },
  steps: ["Every night, Azure Automation reads each person's profile."],  // printed under the drawing, numbered like the pipes
};
```

- A wrong name in a drawing stops the build. `python3 scripts/check-diagrams.py` (needs `pip install playwright` and Chrome) opens the built site at eleven widths in both themes and lists every text, pipe or logo that collides.
- `core: true` puts the part that does the work in a turning gear. `rare: true` draws a pipe dashed, for things like a deployment.
- Logos are the official ones, unchanged: AWS Architecture Icons, Microsoft's product logos and Azure icons, and the projects' own marks. To add one, put the file in `src/logos/` and give it a line in `src/lib/logos.ts`.
- The disaster recovery diagram (`diagrams/disaster-recovery.ts`) also says what is lost and what takes over when its button is pressed.

## Structure

```
src/
  app/           layout, page, global styles and theme tokens
  components/    one component per section, each with its own CSS module
  content/       all text and data, diagrams included
  cursors/       the pointer of each theme, drawings and PNGs
  logos/         official logos used in the diagrams
  lib/           arch.ts (diagram geometry), logos.ts, gear.ts, todo.ts (placeholder helpers)
  types/         content model
```

## Deploy

1. Push to a repo named `<your-username>.github.io` (or any repo name).
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**. Left on "Deploy from a branch", GitHub also runs its own "pages build and deployment" on every push, which publishes the repository as it stands a few seconds before the built site. The deploy job waits for it so the built site always lands last, but GitHub's CDN can keep the branch copy of `/` for about ten minutes. That copy is the repository's own `index.html` (not part of the site), which fetches the built site past the cache (`/?r=…`, tidied away by `ThemeScript`). With the source on GitHub Actions none of this happens.
3. Push to `main`. `.github/workflows/deploy.yml` type-checks, lints, builds and deploys. It sets the base path for project repos automatically.

## Theme

- **Ousia and Pneuma.** Ousia (night, `data-theme="dark"`) is the default; Pneuma (day, `data-theme="light"`) is a click away. A saved choice wins on the next visit. Page palettes are CSS variables at the top of `src/app/globals.css`; the hero's canvas and text colours are at the top of `src/components/Hero.module.css`, its ambient orb colours in `HeroScene.module.css`, the energy orb's in `ThemeOrb.module.css` and its swirl textures in `public/orb/`. The hero switches over 800ms (the orb's morph takes about a second); the rest of the page fades over 600ms, or on the hero's pace during a switch.
- **Theme switches**: the pill at the right of the nav (crescent and "Ousia", or sun and "Pneuma"), and the energy orb in the hero.
- **Pointer**: a dark arrow with a rim in the theme's button colour, periwinkle in Ousia and gold in Pneuma. Over links and buttons it fills with that colour, so it goes from the look of the outlined button to the look of the solid one. The drawings are in `src/cursors/`; after changing one, run `python3 scripts/render-cursors.py`, which makes the PNGs the page uses (Safari doesn't show an SVG cursor with a shadow). The rules are in `src/app/globals.css`. Phones load none of it, and high-contrast mode keeps the system's pointer.
- **Hero** (`Hero.tsx`): the name and intro on the left, the energy orb on the right, nudged toward the name.
  - `ThemeOrb.tsx`: one orb, and a theme switch (`role="switch"`; only its round middle takes the pointer). Pneuma is a glowing gold sphere with needles of light flickering out of it (each its own box, on its own clock), in wisps of gold and teal light circling clockwise, in a soft warm aura; Ousia a ring of water, crystals and violet glow turning counter-clockwise (its sparkles circling the same way) round a glass marble that stays still and sends out ripples, in an indigo aura. Both rings turn once every 36s. Each ring is drawn by `FlowingRing.tsx` through a WebGL shader (`src/lib/water.ts`) that bends it with slow, blob-sized sway and faster surface ripples, scaled per pixel by a flow map: Ousia's water jiggles like water in zero gravity while its crystals stay solid, and Pneuma's light sways at half strength. A ring churns harder on hover and sloshes when its theme arrives. Without WebGL, or with reduced motion, the still pictures show instead; each loop sleeps off screen, in the other theme and in background tabs, and phones redraw at half rate (the turn itself stays on the compositor). Each swirl is a texture turning in two layers at different speeds; sparkles twinkle on three orbits; the aura breathes; the orb drifts as if in calm water (8s: bob 8px, sway 5px, tilt 1.8°, each axis on its own stops). Hovering spins the vortex up; with a mouse, the aura, swirl, core and sparkles lean toward the pointer by different amounts.
  - The morph: the old form collapses into the core (fast, ease-in) while the vortex whirls a step in the arriving form's own direction (`--turn`, counted by `setTheme`: counter-clockwise into Ousia, clockwise into Pneuma); a flash and two shockwave rings mark the change; the new form blooms out of the centre (slower, ease-out) and its core pops in. The nav pill triggers the same morph.
  - Both themes are cut from concept art (not kept in the repo) by two scripts (numpy, SciPy, OpenCV and Pillow). `python3 scripts/cut-pneuma.py concept.png` takes light drawn on a dark background: it lifts the light off the navy, gives it a halo in its own colours (deeper, richer) so it shines on the ivory page, finds the sphere by the circle whose edge is brighter inside than out all the way round, paints the needles out of the wisps (ThemeOrb draws them from the positions it prints), and writes the wisps (`pneuma.webp`), their haze, the sphere and a flow map, as below. Ousia's concept has a transparent background; `python3 scripts/cut-ousia.py concept.png`: it finds the marble by fitting a circle to its glass edge, then writes the ring re-centred on the marble (`ousia.webp`, with the glow round the marble evened out so it turns without a seam), a blurred copy for the slower layer (`ousia-haze.webp`), the marble alone (`ousia-core.webp`) and the water's flow map (`ousia-flow.webp`: free-floating crystals are found as solid islands in the see-through haze, the ones touching the middle are traced by hand in `CRYSTALS`, and all are padded wider than the shader's largest push). If the concept changes size, update the marble's box in `ThemeOrb.module.css` from the numbers the script prints.
  - `HeroScene.tsx`: ambient light only, no lines or patterns. A clean canvas (pearl ivory `#F4F7FA` for Pneuma, midnight navy `#0D1126` for Ousia) under three oversized radial-gradient orbs blurred by 120px that drift and breathe on 14s loops: champagne gold `#F5E2B8` and sky cyan `#DCEAF8` by day; twilight violet `#2E1F5E`, sapphire indigo `#182B5C` and a breath of periwinkle `#8E9EFF` by night. A faint glow trails the pointer with some lag. Switching sends the two main orbs across to trade places with a soft swell while the palette crossfades (800ms). A dither layer keeps the dark gradients from banding.
  - Everything that moves runs on the compositor, the blur is drawn once rather than every frame, and the hero holds still while it is scrolled out of view.

### Commissioned artwork

The ambient background and the orb's swirl can be replaced by pictures, one per theme. Put the files in `public/art/` with these names and push (the build picks them up; a slot without a file keeps the drawn version):

| File | What it replaces | Notes |
| --- | --- | --- |
| `backdrop-ousia` / `backdrop-pneuma` | The ambient orbs | 16:9 or wider, at least 2400px wide, nothing important near the edges. |
| `vortex-ousia` / `vortex-pneuma` | The orb's swirl texture (`public/orb/`) | Square, transparent, centred, the energy fading out before the edges. The core is drawn on top (Ousia's marble covers the middle 24%). It turns slowly, so keep it round. |

Any of `.avif`, `.webp`, `.png`, `.jpg` or `.svg` works. Transparent pictures need real transparency: a grey checkerboard painted into the picture will show. `backdrop.focus` in `src/content/art.ts` sets which part of a painting stays in view when the screen crops it (CSS `object-position`).

- **Selected Work** (`WorkSection.tsx`): three hairline gears turning slowly behind the heading (`GearTrain.tsx`), cards with hairline borders and corner crosshairs, mono metrics that roll into place (`Odometer.tsx`), a hairline gauge (`Gauge.tsx`).
- **Scroll conduit** (`ScrollConduit.tsx`, gear shapes in `src/lib/gear.ts`): a brass pipe down the left margin that fills with water as you read. Each section title has a pair of meshed gears that turn with scroll, pulse when the water arrives, then keep turning slowly. Wide screens only. The water here and in the pipeline demo's pipes is the same blue in both themes (`--water` in `globals.css`).
- **Certifications** (`Certifications.tsx`, content in `src/content/certifications.ts`): two featured credentials as medals, the rest as lists, and an award.
- **Newspaper tabs**: the security section prints as a broadsheet in `SecurityProgram.tsx`, with a day edition for Pneuma and a night edition for Ousia.
- **Fonts** (all SIL Open Font License, bundled in `src/fonts`): Playfair Display for the name in the hero, Plus Jakarta Sans for headings and body, JetBrains Mono for metrics, tags and the deploy log, Libre Baskerville Bold for the newspaper headlines, UnifrakturMaguntia and Old Standard TT for the newspaper.
- **Reduced motion** is respected everywhere: the ambient orbs and gears stand still, the orb does not drift, turn or sparkle and its water does not jiggle (the theme change is a plain crossfade), the pointer glow is off, and counters show their values. Theme colours still fade.
- **Credit**: the footer notes that the artwork and the Ousia/Pneuma motif are fan-made, inspired by Genshin Impact by HoYoverse (`fanNote` in `site.ts`).

## Styling

Components use CSS modules. Tailwind v4 is set up too (utilities only, no Preflight, so existing styles are untouched), and `dark:` follows the site toggle (Ousia) rather than the OS setting.
