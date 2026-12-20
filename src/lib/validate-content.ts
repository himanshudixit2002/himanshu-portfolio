import type { Capability, Contribution, OssProject, Project, QuestionStep, SystemLayer } from "@/content/types";

const HREF = /^(https:\/\/[^\s]+|mailto:[^\s@]+@[^\s@]+\.[^\s@]+|\/[^\s]*|#[\w-]+)$/;
const YEAR_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const HEX = /^#[0-9a-f]{6}$/i;

/** Returns a list of problems; an empty list means the content is publishable. */
export function validateProjects(projects: readonly Project[]): string[] {
  const problems: string[] = [];
  const slugs = new Set<string>();
  const visuals = new Set<string>();

  for (const p of projects) {
    const at = `project "${p.slug}"`;
    if (!/^[a-z0-9-]+$/.test(p.slug)) problems.push(`${at}: slug must be lowercase kebab-case`);
    if (slugs.has(p.slug)) problems.push(`${at}: duplicate slug`);
    slugs.add(p.slug);
    if (visuals.has(p.visual)) problems.push(`${at}: visual "${p.visual}" is already used by another project`);
    visuals.add(p.visual);

    for (const field of ["title", "tagline", "summary", "role", "problem", "contribution", "status", "platform"] as const) {
      if (!p[field].trim()) problems.push(`${at}: ${field} is empty`);
    }
    if (p.stack.length === 0) problems.push(`${at}: stack is empty`);
    if (p.categories.length === 0) problems.push(`${at}: needs at least one category`);
    if (p.highlights.length < 2) problems.push(`${at}: needs at least two highlights`);
    if (!HEX.test(p.accent)) problems.push(`${at}: accent must be a #rrggbb colour`);

    if (!YEAR_MONTH.test(p.period.start)) problems.push(`${at}: period.start must be YYYY-MM`);
    if (p.period.end !== undefined) {
      if (!YEAR_MONTH.test(p.period.end)) problems.push(`${at}: period.end must be YYYY-MM`);
      else if (p.period.end < p.period.start) problems.push(`${at}: period ends before it starts`);
    }

    for (const m of p.metrics) {
      if (!m.value.trim() || !m.label.trim()) problems.push(`${at}: metric with an empty value or label`);
    }

    const mediaIds = new Set<string>();
    for (const m of p.media) {
      if (mediaIds.has(m.id)) problems.push(`${at}: duplicate media id "${m.id}"`);
      mediaIds.add(m.id);
      if (m.alt.trim().length < 20) problems.push(`${at}: media "${m.id}" needs descriptive alt text`);
      if (m.kind === "illustration" && !/illustration/i.test(m.alt)) {
        problems.push(`${at}: media "${m.id}" is an illustration but its alt text does not say so`);
      }
      if (m.kind === "screenshot" && (!m.src || !m.width || !m.height)) {
        problems.push(`${at}: screenshot "${m.id}" needs src, width and height`);
      }
    }

    for (const l of p.links) {
      if (!HREF.test(l.href)) problems.push(`${at}: malformed link "${l.href}"`);
    }
  }

  return problems;
}

export function validateSystem(layers: readonly SystemLayer[], steps: readonly QuestionStep[]): string[] {
  const problems: string[] = [];
  const ids = new Set(layers.map((l) => l.id));
  if (ids.size !== layers.length) problems.push("system: duplicate layer id");

  const stepIds = new Set<string>();
  for (const s of steps) {
    if (stepIds.has(s.id)) problems.push(`system: duplicate step id "${s.id}"`);
    stepIds.add(s.id);
    if (!ids.has(s.layer)) problems.push(`system: step "${s.id}" points at unknown layer "${s.layer}"`);
  }
  return problems;
}

/** Every capability must point at real projects — no skill without evidence. */
export function validateCapabilities(capabilities: readonly Capability[], projects: readonly Project[]): string[] {
  const slugs = new Set(projects.map((p) => p.slug));
  const problems: string[] = [];
  for (const c of capabilities) {
    if (c.projects.length === 0 && !c.experience) problems.push(`capability "${c.id}": no evidence`);
    for (const slug of c.projects) {
      if (!slugs.has(slug)) problems.push(`capability "${c.id}": unknown project "${slug}"`);
    }
  }
  return problems;
}

export function isValidHref(href: string): boolean {
  return HREF.test(href);
}

const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Open-source contributions: every pull request points at a known project and reads well in one line. */
export function validateContributions(projects: readonly OssProject[], contributions: readonly Contribution[]): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const p of projects) {
    const at = `open-source project "${p.id}"`;
    if (ids.has(p.id)) problems.push(`${at}: duplicate id`);
    ids.add(p.id);
    if (!/^[\w.-]+\/[\w.-]+$/.test(p.repo)) problems.push(`${at}: repo must be owner/name`);
    if (!HEX.test(p.accent)) problems.push(`${at}: accent must be a #rrggbb colour`);
    if (!/^\d+(\.\d)?k?$/.test(p.stars)) problems.push(`${at}: stars must look like 16k or 2.9k`);
  }

  const seen = new Set<string>();
  for (const c of contributions) {
    const at = `contribution "${c.project}#${c.number}"`;
    if (!ids.has(c.project)) problems.push(`${at}: unknown project`);
    if (seen.has(`${c.project}#${c.number}`)) problems.push(`${at}: listed twice`);
    seen.add(`${c.project}#${c.number}`);
    if (!Number.isInteger(c.number) || c.number <= 0) problems.push(`${at}: number must be a positive integer`);
    if (c.fixesRepo !== undefined && (!c.fixes || !/^[\w.-]+\/[\w.-]+$/.test(c.fixesRepo))) problems.push(`${at}: fixesRepo must be owner/name, next to fixes`);
    if (!c.title.trim()) problems.push(`${at}: title is empty`);
    if (!c.summary.trim() || c.summary.length > 160) problems.push(`${at}: summary must be one line of at most 160 characters`);
    if (c.tags.length === 0) problems.push(`${at}: needs at least one tag`);
    if (!DATE.test(c.opened)) problems.push(`${at}: opened must be YYYY-MM-DD`);
    if (c.status === "merged") {
      if (!c.merged || !DATE.test(c.merged)) problems.push(`${at}: a merged pull request needs its merge date`);
      else if (c.merged < c.opened) problems.push(`${at}: merged before it was opened`);
    } else if (c.merged) problems.push(`${at}: only a merged pull request has a merge date`);
    if (c.headline !== undefined && (!c.headline.trim() || c.headline.length > 80)) problems.push(`${at}: headline must be at most 80 characters`);
    if (c.points && (c.points.length === 0 || c.points.length > 4 || c.points.some((t) => !t.trim() || t.length > 140)))
      problems.push(`${at}: points must be one to four lines of at most 140 characters`);
    if (c.showcase) {
      for (const side of ["before", "after"] as const) {
        const lines = c.showcase[side];
        if (lines.length === 0 || lines.length > 5) problems.push(`${at}: showcase ${side} needs one to five lines`);
        if (lines.some((l) => !l.text.trim() || !["cmd", "out", "ok", "err"].includes(l.kind)))
          problems.push(`${at}: showcase ${side} has an empty line or an unknown kind`);
      }
    }
  }
  return problems;
}
