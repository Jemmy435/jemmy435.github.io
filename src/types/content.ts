import type { LogoName } from "@/lib/logos";

/**
 * Content model for the whole site.
 * Every section of the page is rendered from typed objects in src/content.
 */

/** A value you still need to fill in. Rendered with a gold highlight while site.showTodos is true. */
export type Todo = { readonly todo: string };
/** Text that may still be a placeholder. */
export type Txt = string | Todo;

export type IconName =
  | "book" | "bolt" | "box" | "calendar" | "check" | "clock" | "close" | "cloud" | "copy"
  | "database" | "flask" | "gear" | "git" | "globe" | "key" | "laptop" | "layers" | "list"
  | "lock" | "logout" | "mail" | "menu" | "moon" | "pin" | "play" | "power" | "refresh"
  | "server" | "shield" | "sun" | "tag" | "user";

export interface Fact { value: string; label: string }
export interface Point { icon: IconName; title: string; text: string }
export type Tone = "live" | "wip";
export interface Status { label: Txt; tone: Tone }

/* ---------- Site and profile ---------- */

export interface NavItem { id: string; label: string }

/** A colour theme. Light is Pneuma, dark is Ousia. */
export interface ThemeInfo {
  name: string;
  /** What the word means, shown as a tooltip. */
  meaning: string;
  mode: "light" | "dark";
}

export interface SiteConfig {
  title: string;
  description: string;
  /** Show gold highlights on placeholders. Set to false once everything is filled in. */
  showTodos: boolean;
  nav: NavItem[];
  themes: { light: ThemeInfo; dark: ThemeInfo };
  footerNote: string;
  /** Small print under the footer: credits the inspiration for the artwork and the theme names. */
  fanNote: string;
  sourceHref: Txt;
}

export interface Profile {
  name: Txt;
  initials: Txt;
  location: Txt;
  headline: string;
  summary: string;
  email: Txt;
  github: Txt;
  /** Leave out to hide the LinkedIn links. */
  linkedin?: Txt;
}

export interface SectionHead { id: string; title: string; intro: string }

/* ---------- Certifications ---------- */

export interface Credential { name: string; issuer: string; /** Public badge or verification page */ href?: string }
export interface CredentialGroup { title: string; items: Credential[] }
export interface Award { name: string; event: string; issuer: string }
export interface Certifications extends SectionHead {
  /** Shown large, first */
  featured: Credential[];
  groups: CredentialGroup[];
  award?: Award;
}

/* ---------- Architecture diagrams ---------- */

export type Side = "above" | "below" | "left" | "right";
/** Where a logo's centre is, and which side its text is on (below, unless it says otherwise). */
export type Spot = readonly [x: number, y: number, text?: Side];
/** A zone's frame, and where its title stands: top left, unless a pipe comes in there. */
export type Box = readonly [x: number, y: number, width: number, height: number, title?: "top" | "top right" | "bottom left" | "bottom right"];

/** One service: its logo with a name under it. "\n" starts a new line. */
export interface ArchNode {
  logo: LogoName;
  name: string;
  /** Small text under the name, in the wide drawing only. */
  note?: string;
  /** Shorter name for the tall drawing. */
  brief?: string;
  /** The part that does the work: it sits in a turning gear. */
  core?: boolean;
  /** A step that happens in this service: its number stands on the corner of the logo. */
  step?: number;
  /** What it becomes once that many steps are done (failover walkthrough). */
  after?: { step: number; name?: string; brief?: string; note?: string };
}

/** A box around what belongs together: a tenant, a subscription, a region. */
export interface ArchZone { title: string; logo?: LogoName }

export interface ArchPipe {
  /** Which numbered step it shows. */
  step?: number;
  /** A word or two next to the pipe, in the wide drawing only. */
  label?: string;
  /** Used now and then instead of on every run, such as a deployment: dashed, without flow. */
  rare?: boolean;
}

/** One drawing: coordinates for every node and zone, and a route per pipe (see src/lib/arch.ts). */
export interface ArchDrawing {
  size: readonly [width: number, height: number];
  nodes: Record<string, Spot>;
  zones: Record<string, Box>;
  pipes: Record<string, string>;
}

export interface Arch {
  /** The whole picture in words, for screen readers and search engines. */
  description: string;
  /** Short caption under a newspaper plate. */
  caption?: string;
  nodes: Record<string, ArchNode>;
  zones: Record<string, ArchZone>;
  pipes: Record<string, ArchPipe>;
  wide: ArchDrawing;
  /** The same system stacked for phones. */
  tall: ArchDrawing;
  /** What happens, in order. The numbers match the ones on the pipes. */
  steps: string[];
  /** Facts that belong to the picture but have no place in it. */
  also?: { label: string; items: string[] }[];
}

/* ---------- Failover walkthrough ---------- */

/** An architecture that can fail over. The lists hold ids from `arch`. */
export interface Failover {
  arch: Arch;
  /** The region that goes down: what is lost with it, and its title before and after. */
  primary: { zone: string; down: string; nodes: string[]; pipes: string[] };
  /** The region that takes over: pipes that fill once traffic has moved, and its title then. */
  recovery: { zone: string; serving: string; pipes: string[] };
  /** Traffic moves to the recovery region once this many steps are done. */
  trafficAfterStep: number;
  note: string;
  messages: { normal: string; running: string; done: string };
}

/* ---------- Projects ---------- */

export interface Milestone { label: string; done: boolean }

export interface Project {
  id: string;
  layout: "featured" | "wide";
  tag: string;
  status: Status;
  title: string;
  lead: string;
  facts?: Fact[];
  diagram?: Arch;
  failover?: Failover;
  pointsTitle?: string;
  points?: Point[];
  result?: Txt;
  milestones?: Milestone[];
  stack: Txt[];
  link?: { label: string; href: Txt };
}

/* ---------- Security program ---------- */

export interface AnnexControl { id: string; name: string }

export interface SecurityArea {
  id: string;
  tab: { label: string; short?: string; icon: IconName };
  title: string;
  lead: string;
  /** What the work produced, printed as a stamp. Not how far an organization is with it. */
  made: string;
  diagram: Arch;
  points: Point[];
  /** `controls` are printed with their names; `also` holds the others, which are only counted. */
  annex: { controls: AnnexControl[]; also?: string[]; where?: string };
  /** Where the story goes on, printed as "Continued: …". */
  link?: { label: string; href: string };
}

/** The newspaper frame around the security tabs. */
export interface Gazette {
  masthead: string;
  motto: string;
  /** Year shown either side of the crest. */
  established: string;
  issue: string;
  place: string;
  edition: string;
}

export interface SecurityProgram extends SectionHead {
  facts: Fact[];
  gazette: Gazette;
  areas: SecurityArea[];
}

/* ---------- Experience and skills ---------- */

/** A role held at the same place as its job entry, shown under it in order. */
export interface Role { title: Txt; points: string[] }
/** One entry on the timeline. With `roles`, `title` names the employer and each role lists its own points. */
export interface Job { when: Txt; duration?: Txt; title: Txt; org: Txt; points: string[]; roles?: Role[] }

export type SkillLevel = "prod" | "learn";
export interface Skill { name: Txt; level: SkillLevel }
export interface SkillGroup { title: string; skills: Skill[] }

export interface ContactBlock { title: string; intro: string }

/* ---------- Hero artwork ---------- */

/**
 * One picture per theme: a file name in public/art/. Leave off the extension
 * and the build accepts .avif, .webp, .png, .jpg or .svg.
 */
export interface ArtPair { ousia?: string; pneuma?: string }

export interface HeroArt {
  /** Full paintings of the sky, one per theme; they replace the drawn ones. */
  backdrop: ArtPair & {
    /** CSS object-position: the part of the painting kept in view when the screen crops it. */
    focus?: string;
  };
  /**
   * The orb's swirl, one per theme: square, transparent, centred, the energy
   * fading out before the edges. Keep the very centre dark or clear: the core
   * (a black hole, a star) is drawn on top. Without a file the built-in
   * texture in public/orb/ is used.
   */
  vortex: ArtPair;
}

/** A slot after the build has looked for its files: a URL, or null to draw the built-in layer. */
export interface ResolvedPair { ousia: string | null; pneuma: string | null }
/** The orb's swirl per theme: a commissioned picture, or the built-in texture. */
export interface ResolvedOrb {
  /** Ousia's water ring (turns counter-clockwise), its blurred haze (the slower layer) and the glass marble (still) */
  ousia: string;
  ousiaHaze: string;
  ousiaCore: string;
  /** Where the ring's water may jiggle (white) and where it must stay solid (black: crystals, the marble's edge) */
  ousiaFlow: string;
  /** Pneuma's wisps of light (turn clockwise), their haze, the gold sphere (still) and where the light may sway */
  pneuma: string;
  pneumaHaze: string;
  pneumaCore: string;
  pneumaFlow: string;
}
export interface ResolvedHeroArt {
  backdrop: ResolvedPair & { focus: string };
  orb: ResolvedOrb;
}
