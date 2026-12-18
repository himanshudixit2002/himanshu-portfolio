import { describe, expect, it } from "vitest";
import {
  allPullsHref,
  contributedProjects,
  contributions,
  issueHref,
  openSourceStats,
  orderedContributions,
  ossProjects,
  pullHref,
} from "@/content/open-source";
import type { Contribution } from "@/content/types";
import { isValidHref, validateContributions } from "@/lib/validate-content";

const pr = (overrides: Partial<Contribution>): Contribution => ({ ...contributions[0], ...overrides });

describe("open-source contributions", () => {
  it("pass validation", () => {
    expect(validateContributions(ossProjects, contributions)).toEqual([]);
  });

  it("link to the pull request, the issue and the full list on GitHub", () => {
    for (const c of contributions) {
      expect(isValidHref(pullHref(c))).toBe(true);
      expect(pullHref(c)).toMatch(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+$/);
      const issue = issueHref(c);
      if (issue) expect(issue).toMatch(/\/issues\/\d+$/);
    }
    expect(isValidHref(allPullsHref)).toBe(true);
  });

  it("show merged work first, newest first", () => {
    const ordered = orderedContributions([
      pr({ number: 1, status: "open", opened: "2026-12-20", merged: undefined }),
      pr({ number: 2, status: "merged", opened: "2026-10-01", merged: "2026-10-03" }),
      pr({ number: 3, status: "merged", opened: "2026-11-01", merged: "2026-11-05" }),
      pr({ number: 4, status: "closed", opened: "2026-12-25", merged: undefined }),
    ]);
    expect(ordered.map((c) => c.number)).toEqual([3, 2, 1, 4]);
  });

  it("count what is on the page", () => {
    const stats = openSourceStats();
    expect(stats.pulls).toBe(contributions.length);
    expect(stats.merged + stats.open).toBeLessThanOrEqual(stats.pulls);
    expect(stats.projects).toBe(contributedProjects().length);
  });
});

describe("contribution validation catches problems", () => {
  it("unknown projects, duplicates and missing merge dates", () => {
    const problems = validateContributions(ossProjects, [
      pr({ project: "nope" }),
      pr({ number: 5 }),
      pr({ number: 5 }),
      pr({ number: 6, status: "merged", merged: undefined }),
      pr({ number: 7, status: "open", merged: "2026-12-01" }),
      pr({ number: 8, summary: "x".repeat(200) }),
    ]);
    expect(problems.some((p) => p.includes("unknown project"))).toBe(true);
    expect(problems.some((p) => p.includes("listed twice"))).toBe(true);
    expect(problems.some((p) => p.includes("needs its merge date"))).toBe(true);
    expect(problems.some((p) => p.includes("only a merged"))).toBe(true);
    expect(problems.some((p) => p.includes("160 characters"))).toBe(true);
  });
});
