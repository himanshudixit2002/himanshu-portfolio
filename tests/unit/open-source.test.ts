import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ShowMore } from "@/components/home/ShowMore";
import {
  allPullsHref,
  contributions,
  issueHref,
  mergedProjects,
  openSourceStats,
  orderedContributions,
  ossProjects,
  pullHref,
  reviewingProjects,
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

  it("link to an issue in another repo when fixesRepo is set", () => {
    expect(issueHref(pr({ project: "quarkus", fixes: 12, fixesRepo: "flutter/flutter" }))).toBe("https://github.com/flutter/flutter/issues/12");
    expect(issueHref(pr({ project: "quarkus", fixes: 12, fixesRepo: undefined }))).toBe("https://github.com/quarkusio/quarkus/issues/12");
    const problems = validateContributions(ossProjects, [pr({ fixes: undefined, fixesRepo: "flutter/flutter" })]);
    expect(problems.some((p) => p.includes("fixesRepo"))).toBe(true);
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
    expect(stats.mergedProjects).toBe(mergedProjects().length);
  });
});

describe("the star total counts merged work only", () => {
  const merged = (project: string, number: number) => pr({ project, number, status: "merged", opened: "2026-12-01", merged: "2026-12-02" });
  const open = (project: string, number: number) => pr({ project, number, status: "open", merged: undefined });
  const closed = (project: string, number: number) => pr({ project, number, status: "closed", merged: undefined });
  const starsOf = (...ids: string[]) =>
    ids.reduce((sum, id) => sum + Math.round(parseFloat(ossProjects.find((p) => p.id === id)!.stars) * 1000), 0);
  const total = (stars: number) => `${Math.floor(stars / 1000)}k+`;

  it("adds the stars of a project that merged a pull request", () => {
    const stats = openSourceStats([merged("quarkus", 1), merged("netty", 2)]);
    expect(stats).toMatchObject({ merged: 2, open: 0, mergedProjects: 2, stars: total(starsOf("quarkus", "netty")) });
  });

  it("adds nothing for a pull request in review", () => {
    const before = openSourceStats([merged("quarkus", 1)]);
    const after = openSourceStats([merged("quarkus", 1), open("home-assistant", 2), open("quarkus", 3)]);
    expect(after.stars).toBe(before.stars);
    expect(after).toMatchObject({ merged: 1, open: 2, mergedProjects: 1 });
  });

  it("adds nothing for a closed pull request", () => {
    const stats = openSourceStats([merged("quarkus", 1), closed("home-assistant", 2)]);
    expect(stats).toMatchObject({ merged: 1, open: 0, mergedProjects: 1, stars: total(starsOf("quarkus")) });
  });

  it("counts a project once, however many pull requests it has", () => {
    const many = Array.from({ length: 100 }, (_, i) => open("home-assistant", 100 + i));
    const stats = openSourceStats([merged("quarkus", 1), merged("quarkus", 2), merged("quarkus", 3), ...many]);
    expect(stats).toMatchObject({ merged: 3, open: 100, mergedProjects: 1, stars: total(starsOf("quarkus")) });
  });

  it("is zero until something is merged", () => {
    expect(openSourceStats([open("istio", 1), closed("netty", 2)])).toMatchObject({ merged: 0, mergedProjects: 0, stars: "0" });
  });

  it("never reads higher than the real sum", () => {
    const shown = parseInt(openSourceStats().stars, 10) * 1000;
    expect(shown).toBeLessThanOrEqual(starsOf(...mergedProjects().map((p) => p.id)));
  });

  it("keeps merged projects apart from those still reviewing", () => {
    const list = [merged("istio", 1), open("istio", 2), open("tidb", 3), open("tidb", 4), closed("pot", 5)];
    expect(mergedProjects(list).map((p) => p.id)).toEqual(["istio"]);
    expect(reviewingProjects(list).map((p) => p.id)).toEqual(["tidb"]);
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

  it("long headlines, too many points and empty before-and-after panels", () => {
    const problems = validateContributions(ossProjects, [
      pr({ number: 9, headline: "x".repeat(90) }),
      pr({ number: 10, points: ["a", "b", "c", "d", "e"] }),
      pr({ number: 11, showcase: { before: [], after: [{ kind: "ok", text: "" }] } }),
    ]);
    expect(problems.some((p) => p.includes("headline"))).toBe(true);
    expect(problems.some((p) => p.includes("one to four lines"))).toBe(true);
    expect(problems.some((p) => p.includes("showcase before"))).toBe(true);
    expect(problems.some((p) => p.includes("empty line"))).toBe(true);
  });
});

describe("Show more", () => {
  const render = (n: number) =>
    renderToStaticMarkup(
      createElement(
        ShowMore,
        { initial: 3, step: 3, label: "Pull requests" },
        Array.from({ length: n }, (_, i) => createElement("article", { key: i }, `card ${i}`)),
      ),
    );

  it("puts every card in the HTML but opens only the first three", () => {
    const html = render(8);
    expect(html.match(/<li/g)).toHaveLength(8);
    expect(html.match(/data-open/g)).toHaveLength(3);
    expect(html.match(/data-later/g)).toHaveLength(5);
    expect(html).toContain("Show 3 more");
    expect(html).toContain("Showing 3 of 8");
  });

  it("has no button when everything already fits", () => {
    const html = render(3);
    expect(html).not.toContain("Show");
    expect(html).not.toContain("data-later");
  });
});
