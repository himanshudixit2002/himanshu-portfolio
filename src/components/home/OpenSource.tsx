import type { CSSProperties } from "react";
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
import type { Contribution } from "@/content/types";
import { formatDay } from "@/lib/format";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ArrowUpRight, GitMerge, GitPullRequest, Star } from "@/components/ui/icons";
import s from "./oss.module.css";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

const STATUS = {
  merged: { label: "Merged", Icon: GitMerge },
  open: { label: "In review", Icon: GitPullRequest },
  closed: { label: "Closed", Icon: GitPullRequest },
} as const;

/**
 * Open-source work, straight after the first screen: the counts, the
 * projects, then every pull request as a node on a commit graph — merged
 * ones filled, open ones ringed — with what it changed in one line. All of
 * it comes from content/open-source.ts, so a new pull request is one entry.
 */
export function OpenSource() {
  const stats = openSourceStats();
  const projects = contributedProjects();
  const list = orderedContributions();

  const figures = [
    { value: String(stats.merged), label: stats.merged === 1 ? "Pull request merged" : "Pull requests merged" },
    { value: String(stats.pulls), label: "Pull requests opened" },
    { value: String(stats.projects), label: stats.projects === 1 ? "Project" : "Projects" },
    { value: stats.stars, label: "GitHub stars on them" },
  ];

  return (
    <section
      id="open-source"
      aria-labelledby="oss-title"
      data-xray="Server-rendered from content/open-source.ts · the graph line draws with scroll in CSS · no client JavaScript"
      data-tone="dark"
      className="relative isolate section-y overflow-clip bg-ink"
    >
      <div aria-hidden="true" className={s.glow} />
      <div className="container-page">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-16">
          <div className="lg:sticky lg:top-[calc(var(--chrome-h)+2rem)] lg:self-start">
            <p data-reveal className="inline-flex items-center gap-2 text-eyebrow text-[#c4a5ff]">
              <GitMerge className="size-4" />
              Open source
            </p>
            <h2 id="oss-title" data-reveal className="mt-4 text-display text-[clamp(2.25rem,5vw,4rem)] text-balance">
              Code that ships upstream.
            </h2>
            <p data-reveal className="text-lede mt-5 max-w-xl text-muted-inverse">
              Fixes and features for open-source projects that thousands of developers build on, each with tests, reviewed by the
              maintainers.
            </p>

            <dl data-reveal className="mt-8 grid grid-cols-2 gap-3">
              {figures.map((f) => (
                <div key={f.label} className={s.figure}>
                  <dt className="text-xs leading-snug text-dim-inverse">{f.label}</dt>
                  <dd className="text-display order-first text-[clamp(2rem,3.4vw,2.75rem)] tabular-nums">{f.value}</dd>
                </div>
              ))}
            </dl>

            <ul data-reveal className="mt-6 grid gap-2.5" aria-label="Projects contributed to">
              {projects.map((p) => (
                <li key={p.id}>
                  <a href={repoHref(p)} target="_blank" rel="noopener noreferrer" className={`group ${s.project}`} style={vars({ "--accent": p.accent })}>
                    <span aria-hidden="true" className={s.mark}>
                      {p.name.charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-fg-inverse">{p.name}</span>
                      <span className="block truncate text-sm text-muted-inverse">{p.description}</span>
                    </span>
                    <span className="flex flex-none items-center gap-3 font-mono text-xs text-dim-inverse">
                      <span className="hidden sm:inline">{p.language}</span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="size-3.5" />
                        {p.stars}
                      </span>
                      <ArrowUpRight className="size-4 transition-transform duration-(--dur-base) ease-(--ease-out) group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>

            <div data-reveal className="mt-7">
              <ButtonLink href={allPullsHref} variant="secondary" external>
                All my pull requests
              </ButtonLink>
            </div>
          </div>

          <ol className={s.graph} aria-label="Pull requests">
            {list.map((c, i) => (
              <PullRequest key={`${c.project}-${c.number}`} c={c} i={i} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function PullRequest({ c, i }: { c: Contribution; i: number }) {
  const project = projectOf(c);
  const { label, Icon } = STATUS[c.status];
  const issue = issueHref(c);
  const sameDay = c.status === "merged" && c.merged === c.opened;

  return (
    <li className={`sd-rise ${s.item}`} data-status={c.status} style={vars({ "--accent": project.accent, "--sd-i": i })}>
      <span aria-hidden="true" className={s.node}>
        <Icon className="size-3.5" />
      </span>
      <article className={s.card}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="inline-flex items-center gap-2 font-mono text-xs text-muted-inverse">
            <span aria-hidden="true" className={s.dot} />
            {project.repo}
          </span>
          <span className={s.badge} data-status={c.status}>
            <Icon className="size-3.5" />
            {label}
          </span>
        </div>

        <h3 className="mt-3 text-lg leading-snug font-semibold tracking-[-0.015em] text-fg-inverse sm:text-xl">
          <a href={pullHref(c)} target="_blank" rel="noopener noreferrer" className={s.stretch}>
            {c.title}
            <span className="ml-1.5 font-normal text-dim-inverse">#{c.number}</span>
            <span className="sr-only"> (pull request on GitHub, opens in a new tab)</span>
          </a>
        </h3>
        <p className="mt-2 leading-relaxed text-muted-inverse">{c.summary}</p>

        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Touches">
          {c.tags.map((t) => (
            <li key={t} className={s.tag}>
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/8 pt-4 text-sm">
          <p className="text-dim-inverse">
            {c.status === "merged" && c.merged ? (
              <>
                Merged <time dateTime={c.merged}>{formatDay(c.merged)}</time>
                {sameDay && <span className={s.flash}> · same day it was opened</span>}
              </>
            ) : (
              <>
                Opened <time dateTime={c.opened}>{formatDay(c.opened)}</time>
              </>
            )}
          </p>
          <span className="flex items-center gap-4">
            {issue && (
              <a href={issue} target="_blank" rel="noopener noreferrer" className="relative z-1 font-medium text-muted-inverse hover:text-fg-inverse">
                <span className="link-draw">Fixes #{c.fixes}</span>
                <span className="sr-only"> (issue on GitHub, opens in a new tab)</span>
              </a>
            )}
            <span aria-hidden="true" className="inline-flex items-center gap-1 font-medium text-accent-bright">
              View PR
              <ArrowUpRight className={`size-4 ${s.arrow}`} />
            </span>
          </span>
        </div>
      </article>
    </li>
  );
}
