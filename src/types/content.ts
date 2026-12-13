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

/* ---------- Pipeline demo ---------- */

export type LogTone = "cmd" | "dim" | "tag" | "ok";
export interface LogPart { tone?: LogTone; text: string }
/** One printed line. "{sha}" is replaced with a random commit id on each run. */
export type LogLine = LogPart[];

export interface PipelineStage {
  name: string;
  tool: string;
  icon: IconName;
  tip: string;
  log: LogLine[];
}

export interface Pipeline { title: string; intro: string; idle: string; stages: PipelineStage[] }

/* ---------- Diagrams ---------- */

export interface StackLine { name: string; note?: string; accent?: boolean }
export interface Outcome { text: string; ok: boolean }

export interface DiagramNode {
  title: string;
  text?: string;
  pill?: { label: string; tone: "private" | "public" };
  stack?: StackLine[];
  outcomes?: Outcome[];
  steps?: string[];
  meta?: { icon: IconName; text: string };
  variant?: "job" | "result";
}

/** Nodes stacked in one column of a flow, with an optional column caption. */
export interface NodeGroup { caption?: string; nodes: DiagramNode[] }
export type FlowItem = DiagramNode | NodeGroup;

export type DiagramRow =
  | { kind: "flow"; label: string; items: FlowItem[]; note?: string }
  | { kind: "steps"; label: string; items: string[]; note?: string }
  | { kind: "chips"; label: string; items: string[] };

export interface Diagram {
  /** Read by screen readers in place of the drawing. */
  description: string;
  rows: DiagramRow[];
}

/* ---------- Failover walkthrough ---------- */

export interface RegionItem {
  name: string;
  note: string;
  /** Replaces the note once this many failover steps are done. */
  after?: { step: number; note: string };
}
export interface Region { code: string; role: string; items: RegionItem[] }

export interface FailoverSpec {
  description: string;
  edge: DiagramNode[];
  primary: Region;
  recovery: Region;
  link: string;
  steps: string[];
  /** Traffic moves to the recovery region once this many steps are done. */
  trafficAfterStep: number;
  stepsNote: string;
  around: string[];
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
  diagram?: Diagram;
  failover?: FailoverSpec;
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
  status: Status;
  diagram: Diagram;
  points: Point[];
  annex: { controls: AnnexControl[]; more: number };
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
