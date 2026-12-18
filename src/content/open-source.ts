import type { Contribution, OssProject } from "./types";

/*
 * Open-source contributions, shown near the top of the homepage and on the
 * résumé. To add one: add its project below (once), then add the pull
 * request to `contributions`. When a pull request is merged, set its status
 * to "merged" and add the merge date. Everything else (the counts, the
 * order, the links) is worked out from these two lists, and
 * tests/unit/open-source.test.ts checks them.
 */

export const ossProjects: OssProject[] = [
  {
    id: "quarkus",
    name: "Quarkus",
    repo: "quarkusio/quarkus",
    description: "Kubernetes-native Java framework from Red Hat",
    language: "Java",
    stars: "16k",
    accent: "#4695eb",
  },
  {
    id: "pot",
    name: "Python Optimal Transport",
    repo: "PythonOT/POT",
    description: "Optimal transport solvers for machine learning",
    language: "Python",
    stars: "2.9k",
    accent: "#f5b942",
  },
];

export const contributions: Contribution[] = [
  {
    project: "quarkus",
    number: 59456,
    title: "Allow choosing the key type in the Let's Encrypt CLI",
    summary: "Adds --key-algorithm (RSA or EC) and --key-size to issuing and renewing certificates, where every key used to be RSA 2048.",
    status: "open",
    opened: "2026-12-17",
    fixes: 59408,
    tags: ["Java", "CLI", "TLS", "Docs", "Tests"],
  },
  {
    project: "quarkus",
    number: 59429,
    title: "Do not index files under META-INF as classes",
    summary: "Fixes a build crash when a jar ships a text file ending in .class: indexing now skips META-INF but keeps multi-release classes.",
    status: "merged",
    opened: "2026-12-16",
    merged: "2026-12-16",
    fixes: 59412,
    tags: ["Java", "Jandex", "Build", "Tests"],
  },
  {
    project: "pot",
    number: 957,
    title: "Respect method in ot.solve for unbalanced OT",
    summary: "Makes ot.solve run the solver you ask for instead of always Sinkhorn, adds a log-domain solver, and turns silent fallbacks into clear errors.",
    status: "open",
    opened: "2026-12-15",
    fixes: 956,
    tags: ["Python", "NumPy", "Solvers", "Docs", "Tests"],
  },
];

export const projectOf = (c: Contribution): OssProject => {
  const project = ossProjects.find((p) => p.id === c.project);
  if (!project) throw new Error(`Unknown open-source project "${c.project}"`);
  return project;
};

export const pullHref = (c: Contribution) => `https://github.com/${projectOf(c).repo}/pull/${c.number}` as const;
export const issueHref = (c: Contribution) => (c.fixes ? (`https://github.com/${projectOf(c).repo}/issues/${c.fixes}` as const) : undefined);
export const repoHref = (p: OssProject) => `https://github.com/${p.repo}` as const;

/** Every pull request Himanshu has opened against projects he doesn't own. */
export const allPullsHref =
  "https://github.com/search?q=author%3Ahimanshudixit2002+type%3Apr+-user%3Ahimanshudixit2002&type=pullrequests" as const;

const rank: Record<Contribution["status"], number> = { merged: 0, open: 1, closed: 2 };

/** Merged first, then open, then closed; newest first within each. */
export function orderedContributions(list: readonly Contribution[] = contributions): Contribution[] {
  return [...list].sort((a, b) => rank[a.status] - rank[b.status] || (b.merged ?? b.opened).localeCompare(a.merged ?? a.opened));
}

/** "16k" → 16000, "2.9k" → 2900. */
const starCount = (stars: string) => Math.round(parseFloat(stars) * (/k$/i.test(stars) ? 1000 : 1));

export function openSourceStats(list: readonly Contribution[] = contributions) {
  const projectIds = new Set(list.map((c) => c.project));
  const stars = ossProjects.filter((p) => projectIds.has(p.id)).reduce((sum, p) => sum + starCount(p.stars), 0);
  return {
    pulls: list.length,
    merged: list.filter((c) => c.status === "merged").length,
    open: list.filter((c) => c.status === "open").length,
    projects: projectIds.size,
    stars: stars >= 1000 ? `${(stars / 1000).toFixed(stars >= 10000 ? 0 : 1)}k` : String(stars),
  };
}

/** Projects with at least one contribution, the busiest first. */
export function contributedProjects(list: readonly Contribution[] = contributions): OssProject[] {
  const count = (p: OssProject) => list.filter((c) => c.project === p.id).length;
  return ossProjects.filter((p) => count(p) > 0).sort((a, b) => count(b) - count(a));
}
