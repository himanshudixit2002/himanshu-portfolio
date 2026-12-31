import type { StaticImageData } from "next/image";

export type Href = `https://${string}` | `mailto:${string}` | `/${string}` | `#${string}`;

export type LinkItem = {
  label: string;
  href: Href;
};

export type NavItem = LinkItem & {
  /** Planned routes stay in the model but are not rendered until they exist. */
  status: "live" | "planned";
};

export type Profile = {
  name: string;
  role: string;
  location: string;
  headline: [string, string];
  intro: string;
  bio: string[];
  /** What Himanshu is looking for now, shown in the hero and the intro. */
  availability: string;
  /** His photo, cut out from its background so it can sit on any surface — a static import, so it carries its size. */
  photo: { src: StaticImageData; alt: string };
  email: string;
  links: {
    github: LinkItem;
    linkedin: LinkItem;
  };
};

export type ProjectCategory = "Product" | "Systems" | "AI & Data" | "Tools";

/** Flagship projects get a homepage chapter; selected ones live on /work. */
export type ProjectTier = "flagship" | "selected";

/**
 * `illustration` means an original drawing of the interface with sample data.
 * It must be labelled as such wherever it appears, and is replaced by a
 * `screenshot` once real captures from a sample tenant exist.
 */
export type MediaKind = "illustration" | "screenshot";

export type ProjectMedia = {
  id: string;
  kind: MediaKind;
  alt: string;
  /** Path under /public for screenshots. Illustrations are components. */
  src?: `/${string}`;
  width?: number;
  height?: number;
};

export type ProjectLink = LinkItem & {
  kind: "live" | "store" | "source" | "docs";
};

/** Signature visual for each project. Mapped to components in components/visuals. */
export type VisualId =
  | "cw-applicability"
  | "ssk-system"
  | "elepeia-teardown"
  | "cafe-night"
  | "kv-explorer"
  | "cluster-lab"
  | "vitals-efficiency"
  | "scopeforge-guard"
  | "rx-sync"
  | "fraud-graph"
  | "gateway-anomaly"
  | "skintellect-pipeline"
  | "shortener-lab"
  | "two-sum";

/** A figure shown on the page. Every one needs a matching note in editorial/sources.ts. */
export type Metric = {
  value: string;
  label: string;
};

export type Decision = {
  title: string;
  body: string;
};

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  categories: ProjectCategory[];
  tier: ProjectTier;
  /** Year-month strings, e.g. "2025-06". `end` omitted means ongoing. */
  period: { start: string; end?: string };
  status: string;
  platform: string;
  role: string;
  problem: string;
  contribution: string;
  stack: string[];
  highlights: { title: string; body: string }[];
  metrics: Metric[];
  decisions: Decision[];
  /** How a reader can check the work: tests, docs, CI. */
  evidence: string[];
  limitations: string[];
  media: ProjectMedia[];
  links: ProjectLink[];
  visual: VisualId;
  /** Hex colour taken from the project's own brand or theme. */
  accent: string;
};

export type LayerId = "client" | "rules" | "assistant" | "reporting";

export type SystemLayer = {
  id: LayerId;
  name: string;
  tech: string;
  summary: string;
  body: string;
};

export type QuestionStep = {
  id: string;
  label: string;
  layer: LayerId;
  body: string;
};

export type Role = {
  company: string;
  via?: string;
  title: string;
  location: string;
  period: { start: string; end?: string };
  summary: string;
  achievements: { title: string; body: string; metric?: Metric }[];
  stack: string[];
};

export type Capability = {
  id: string;
  name: string;
  description: string;
  /** Project slugs that demonstrate this capability. */
  projects: string[];
  /** The Cleartrip role demonstrates it too. */
  experience: boolean;
};

/** An open-source project Himanshu has contributed to. */
export type OssProject = {
  /** Short id that contributions point at, e.g. "quarkus". */
  id: string;
  name: string;
  /** owner/name on GitHub. */
  repo: string;
  description: string;
  language: string;
  /** Rounded star count as shown on GitHub, e.g. "16k". Shown, and counted in the total, only once a pull request is merged there. */
  stars: string;
  /** Hex colour from the project's own brand. */
  accent: string;
};

export type ContributionStatus = "merged" | "open" | "closed";

/** One pull request to someone else's project. Newest additions go at the top of the list. */
export type Contribution = {
  project: string;
  number: number;
  title: string;
  /** One line on what it changed for the project's users. */
  summary: string;
  status: ContributionStatus;
  /** YYYY-MM-DD. */
  opened: string;
  /** YYYY-MM-DD, for merged pull requests. */
  merged?: string;
  /** The issue it fixes, if any. */
  fixes?: number;
  /** owner/name where that issue lives, when it isn't the project's own repo. */
  fixesRepo?: string;
  /** A few words on what it touched: language, area, tests, docs. */
  tags: string[];
  /** The big line on its card, in plain words; the title is used without it. */
  headline?: string;
  /** Two or three short lines on what was done, from the pull request. */
  points?: string[];
  /** A small before-and-after, drawn like a terminal, from the pull request. */
  showcase?: Showcase;
};

/** cmd: a command or call · out: plain output · ok: worked · err: failed. */
export type ShowcaseLine = { kind: "cmd" | "out" | "ok" | "err"; text: string };

export type Showcase = { before: ShowcaseLine[]; after: ShowcaseLine[] };
