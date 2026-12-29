import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import {
  allPullsHref,
  contributedProjects,
  issueHref,
  openSourceStats,
  orderedContributions,
  projectOf,
  pullHref,
  repoHref,
} from "@/content/open-source";
import { profile } from "@/content/profile";
import type { Contribution } from "@/content/types";
import { formatDay } from "@/lib/format";
import { STATUS, Terminal } from "@/components/home/OpenSource";
import { ReelViewer, type ReelItem } from "@/components/oss/ReelViewer";
import { ArrowDown, ArrowUpRight, Check, GitMerge, Star } from "@/components/ui/icons";
import oss from "@/components/home/oss.module.css";
import s from "@/components/oss/reel.module.css";

export const metadata: Metadata = {
  title: "Open source",
  description: "Himanshu Dixit's pull requests to Istio, Netty, Quarkus, Home Assistant, Storybook, TiDB, gRPC Java, PyTorch Lightning, Flutter and Python Optimal Transport, one at a time.",
};

const vars = (v: Record<string, string | number | undefined>) => v as CSSProperties;

export default function OpenSourcePage() {
  const stats = openSourceStats();
  const projects = contributedProjects();
  const list = orderedContributions();

  const items: ReelItem[] = [
    { id: "overview", label: "Overview", sub: `${stats.pulls} pull requests · ${stats.projects} projects`, accent: "#a371f7" },
    ...list.map((c) => ({
      id: `pr-${c.project}-${c.number}`,
      label: c.headline ?? c.title,
      sub: `${projectOf(c).name} · #${c.number}`,
      accent: projectOf(c).accent,
      status: c.status,
    })),
    { id: "more", label: "Everything else", sub: "On GitHub", accent: "#4695eb" },
  ];

  return (
    <>
      <h1 className="sr-only">Open-source contributions</h1>
      <ReelViewer items={items}>
        <div className={s.cover}>
          <div aria-hidden="true" className={s.glow} />
          <p data-anim className="inline-flex items-center gap-2 text-eyebrow text-[#c4a5ff]">
            <GitMerge className="size-4" />
            Open source
          </p>
          <h2 data-anim className="mt-4 text-display text-[clamp(2.5rem,9vw,6rem)] text-balance">
            Code that ships upstream.
          </h2>
          <p data-anim className="text-lede mt-4 max-w-xl text-muted-inverse">
            {stats.pulls} pull requests to projects thousands of developers build on, each with tests and sent to the maintainers for review.
          </p>
          <dl data-anim className={s.stats}>
            {[
              [String(stats.merged), "merged"],
              [String(stats.open), "in review"],
              [String(stats.projects), stats.projects === 1 ? "project" : "projects"],
              [stats.stars, "stars"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="block text-display text-[clamp(1.75rem,6vw,3rem)] tabular-nums">{value}</span>
                  <span aria-hidden="true" className="text-xs text-dim-inverse">
                    {label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <ul data-anim className="mt-6 flex flex-wrap gap-2" aria-label="Projects">
            {projects.map((p) => (
              <li key={p.id}>
                <a href={repoHref(p)} target="_blank" rel="noopener noreferrer" className={s.chip} style={vars({ "--accent": p.accent })}>
                  <span aria-hidden="true" className={s.chipDot} />
                  {p.name}
                  <Star className={`size-3.5 ${oss.goldStar}`} />
                  <span className="font-mono text-xs text-muted-inverse">{p.stars}</span>
                  <span className="sr-only"> stars (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <p data-anim className={s.hint}>
            <span className={s.hintIcon}>
              <ArrowDown className="size-4" />
            </span>
            <span className={s.hintTouch}>Swipe up to see each one</span>
            <span className={s.hintKeys}>Scroll, or press ↓, to see each one</span>
          </p>
        </div>

        {list.map((c, i) => (
          <PullSlide key={`${c.project}-${c.number}`} c={c} n={i + 1} />
        ))}

        <div className={s.end}>
          <div aria-hidden="true" className={s.glow} />
          <p data-anim className="text-eyebrow text-[#c4a5ff]">That&apos;s all {list.length} for now</p>
          <h2 data-anim className="mt-4 text-display text-[clamp(2.25rem,7vw,4.5rem)] text-balance">
            More are on the way.
          </h2>
          <p data-anim className="text-lede mt-4 max-w-lg text-muted-inverse">
            Every pull request, open or merged, is on GitHub.
          </p>
          <div data-anim className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={allPullsHref} target="_blank" rel="noopener noreferrer" className={s.primary}>
              Every pull request on GitHub
              <ArrowUpRight className="size-4" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a href={profile.links.github.href} target="_blank" rel="noopener noreferrer" className={s.secondary}>
              GitHub profile
              <ArrowUpRight className="size-4" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Link href="/" className={s.secondary}>
              Back to the portfolio
            </Link>
          </div>
        </div>
      </ReelViewer>
    </>
  );
}

function PullSlide({ c, n }: { c: Contribution; n: number }) {
  const project = projectOf(c);
  const { label, Icon } = STATUS[c.status];
  const issue = issueHref(c);
  const when = c.status === "merged" && c.merged ? `Merged ${formatDay(c.merged)}` : `Opened ${formatDay(c.opened)}`;

  return (
    <div className={s.pull} data-panel={c.showcase ? "" : undefined}>
      <div aria-hidden="true" className={s.glow} />
      <span aria-hidden="true" className={s.watermark}>
        {String(n).padStart(2, "0")}
      </span>

      <div className={s.words}>
        <div data-anim className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <a href={repoHref(project)} target="_blank" rel="noopener noreferrer" className={s.chip}>
            <span aria-hidden="true" className={s.chipDot} />
            {project.name}
            <Star className={`size-3.5 ${oss.goldStar}`} />
            <span className="font-mono text-xs text-muted-inverse">{project.stars}</span>
            <span className="sr-only"> stars (opens in a new tab)</span>
          </a>
          <span className={s.badge} data-status={c.status}>
            <Icon className="size-3.5" />
            {label}
          </span>
        </div>

        <h2 data-anim className={s.headline}>
          {c.headline ?? c.title}
        </h2>
        <p data-anim className="mt-2 font-mono text-xs text-dim-inverse">
          #{c.number} · {when}
        </p>

        <p data-anim className={s.summary}>
          {c.summary}
        </p>
        {c.points?.length ? (
          <ul data-anim className={s.points}>
            {c.points.map((t) => (
              <li key={t}>
                <Check className="mt-1 size-4 flex-none" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {c.showcase && (
        <figure data-anim className={s.panel} aria-label="Before and after this pull request">
          <Terminal side="before" lines={c.showcase.before} />
          <span aria-hidden="true" className={oss.flow}>
            <ArrowDown className="size-4" />
          </span>
          <Terminal side="after" lines={c.showcase.after} />
        </figure>
      )}

      <div data-anim className={s.actions}>
        <a href={pullHref(c)} target="_blank" rel="noopener noreferrer" className={s.primary}>
          View pull request
          <ArrowUpRight className="size-4" />
          <span className="sr-only"> #{c.number} on GitHub (opens in a new tab)</span>
        </a>
        {issue && (
          <a href={issue} target="_blank" rel="noopener noreferrer" className={s.secondary}>
            Fixes #{c.fixes}
            <span className="sr-only"> (issue on GitHub, opens in a new tab)</span>
          </a>
        )}
      </div>
    </div>
  );
}
