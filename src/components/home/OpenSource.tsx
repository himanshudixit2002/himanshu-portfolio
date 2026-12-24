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
import type { Contribution, ShowcaseLine } from "@/content/types";
import { formatDay } from "@/lib/format";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, GitMerge, GitPullRequest, Play, Star } from "@/components/ui/icons";
import { ReelLink } from "@/components/oss/ReelViewer";
import { ShowMore } from "./ShowMore";
import s from "./oss.module.css";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Cards on the homepage before "Show more", and how many each press adds. */
const FIRST = 3;
const STEP = 3;

export const STATUS = {
  merged: { label: "Merged", Icon: GitMerge },
  open: { label: "In review", Icon: GitPullRequest },
  closed: { label: "Closed", Icon: GitPullRequest },
} as const;

/**
 * Open-source work, straight after the first screen. The counts and the
 * projects up top, then one big card per pull request: a plain headline,
 * what was done, and a small before-and-after drawn like a terminal. Three
 * show at first and "Show more" opens three at a time, so twenty pull
 * requests stay one tidy section rather than an endless scroll. On phones
 * each card is a single column; from 1024px the before-and-after sits
 * beside the words, on alternate sides. Cards rise in as they scroll into
 * view and the "after" lines type in one by one (CSS scroll timelines; at
 * rest without them or with reduced motion). Everything comes from
 * content/open-source.ts, so a new pull request is one entry there.
 */
export function OpenSource() {
  const stats = openSourceStats();
  const projects = contributedProjects();
  const list = orderedContributions();

  const figures: { value: string; label: string; star?: boolean }[] = [
    { value: String(stats.merged), label: stats.merged === 1 ? "Pull request merged" : "Pull requests merged" },
    { value: String(stats.open), label: "In review now" },
    { value: String(stats.projects), label: stats.projects === 1 ? "Project" : "Projects" },
    { value: stats.stars, label: "GitHub stars on those projects", star: true },
  ];

  return (
    <section
      id="open-source"
      aria-labelledby="oss-title"
      data-xray="Server-rendered from content/open-source.ts · Show more is a small client island · CSS before-and-after panels"
      data-tone="dark"
      className="relative isolate section-y overflow-clip bg-ink"
    >
      <div aria-hidden="true" className={s.glow} />
      <div className="container-page">
        <header className={s.head}>
          <div>
            <p data-reveal className="inline-flex items-center gap-2 text-eyebrow text-[#c4a5ff]">
              <GitMerge className="size-4" />
              Open source
            </p>
            <h2 id="oss-title" data-reveal className="mt-4 text-display text-[clamp(2.25rem,6vw,4.5rem)] text-balance">
              Code that ships upstream.
            </h2>
            <p data-reveal className="text-lede mt-5 max-w-xl text-muted-inverse">
              Fixes and features for open-source projects that thousands of developers build on, each with tests and sent to the
              maintainers for review.
            </p>
          </div>

          <dl data-reveal className={s.figures}>
            {figures.map((f) => (
              <div key={f.label} className={s.figure}>
                <dt className="text-xs leading-snug text-dim-inverse">{f.label}</dt>
                <dd className="order-first inline-flex items-center gap-2 text-display text-[clamp(1.875rem,4vw,2.75rem)] tabular-nums">
                  {f.star && <Star className={`size-[0.7em] flex-none ${s.goldStar}`} />}
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        <ul data-reveal className={s.projects} aria-label="Projects contributed to">
          {projects.map((p) => (
            <li key={p.id}>
              <a href={repoHref(p)} target="_blank" rel="noopener noreferrer" className={`group ${s.project}`} style={vars({ "--accent": p.accent })}>
                <span aria-hidden="true" className={s.mark}>
                  {p.name.charAt(0)}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-fg-inverse">{p.name}</span>
                  <span className="block font-mono text-xs text-dim-inverse">{p.language}</span>
                </span>
                <span className={s.stars}>
                  <Star className={`size-3.5 ${s.goldStar}`} />
                  {p.stars}
                  <span className="sr-only"> stars on GitHub</span>
                </span>
                <ArrowUpRight className={`size-4 flex-none text-dim-inverse ${s.nudge}`} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>

        <div data-reveal className="mt-6">
          <ReelLink className={`group ${s.watch}`}>
            <span aria-hidden="true" className={s.watchIcon}>
              <Play className="size-3.5" />
            </span>
            See them one at a time, full screen
            <ArrowRight className={`size-4 ${s.slide}`} />
          </ReelLink>
        </div>

        <div className="mt-10 md:mt-14">
          <ShowMore
            initial={FIRST}
            step={STEP}
            label="Pull requests"
            footer={
              <p className="mt-8 text-center text-sm text-muted-inverse">
                <a href={allPullsHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-medium hover:text-fg-inverse">
                  <span className="link-draw">Every pull request on GitHub</span>
                  <ArrowUpRight className="size-4" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            }
          >
            {list.map((c, i) => (
              <Spotlight key={`${c.project}-${c.number}`} c={c} i={i} total={list.length} />
            ))}
          </ShowMore>
        </div>
      </div>
    </section>
  );
}

function Spotlight({ c, i, total }: { c: Contribution; i: number; total: number }) {
  const project = projectOf(c);
  const { label, Icon } = STATUS[c.status];
  const issue = issueHref(c);
  const sameDay = c.status === "merged" && c.merged === c.opened;
  const id = `pr-${c.project}-${c.number}`;

  return (
    <article
      aria-labelledby={id}
      className={`sd-rise ${s.card}`}
      data-status={c.status}
      data-panel={c.showcase ? "" : undefined}
      style={vars({ "--accent": project.accent })}
    >
      <span aria-hidden="true" className={s.cardGlow} />

      <div className={s.top}>
        <a href={repoHref(project)} target="_blank" rel="noopener noreferrer" className={s.repo}>
          <span aria-hidden="true" className={s.mark}>
            {project.name.charAt(0)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-fg-inverse">{project.name}</span>
            <span className="flex items-center gap-1.5 font-mono text-xs text-dim-inverse">
              <span className="truncate">{project.repo}</span>
              <span aria-hidden="true">·</span>
              <Star className={`size-3 flex-none ${s.goldStar}`} />
              <span className="flex-none">
                {project.stars}
                <span className="sr-only"> stars</span>
              </span>
            </span>
          </span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <span className={s.badge}>
          <Icon className="size-3.5" />
          {label}
        </span>
        <span aria-hidden="true" className={s.count}>
          {String(i + 1).padStart(2, "0")}
          <span>/{String(total).padStart(2, "0")}</span>
        </span>
      </div>

      <div className={s.body}>
        <h3 id={id} className="text-title text-[clamp(1.625rem,3.4vw,2.5rem)] leading-[1.1] text-balance">
          <a href={pullHref(c)} target="_blank" rel="noopener noreferrer" className={s.headline}>
            {c.headline ?? c.title}
            <span className="sr-only"> (pull request on GitHub, opens in a new tab)</span>
          </a>
        </h3>
        <p className="mt-3 font-mono text-xs leading-relaxed text-dim-inverse">
          #{c.number} · {c.title}
        </p>

        {c.points?.length ? (
          <ul className={s.points}>
            {c.points.map((t) => (
              <li key={t}>
                <Check className="mt-1 size-4 flex-none" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 text-lg leading-relaxed text-muted-inverse">{c.summary}</p>
        )}

        <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Touches">
          {c.tags.map((t) => (
            <li key={t} className={s.tag}>
              {t}
            </li>
          ))}
        </ul>
      </div>

      {c.showcase && (
        <figure className={s.panel} aria-label="Before and after this pull request">
          <Terminal side="before" lines={c.showcase.before} />
          <span aria-hidden="true" className={s.flow}>
            <ArrowDown className="size-4" />
          </span>
          <Terminal side="after" lines={c.showcase.after} />
        </figure>
      )}

      <div className={s.foot}>
        <p className="text-sm text-dim-inverse">
          {c.status === "merged" && c.merged ? (
            <>
              Merged <time dateTime={c.merged}>{formatDay(c.merged)}</time>
              {sameDay && <span className="text-[#c4a5ff]"> · the day it was opened</span>}
            </>
          ) : (
            <>
              Opened <time dateTime={c.opened}>{formatDay(c.opened)}</time>
            </>
          )}
          {issue && (
            <>
              {" · "}
              <a href={issue} target="_blank" rel="noopener noreferrer" className="font-medium text-muted-inverse hover:text-fg-inverse">
                <span className="link-draw">Fixes #{c.fixes}</span>
                <span className="sr-only"> (issue on GitHub, opens in a new tab)</span>
              </a>
            </>
          )}
        </p>
        <a href={pullHref(c)} target="_blank" rel="noopener noreferrer" className={`group ${s.cta}`}>
          View pull request
          <ArrowUpRight className={`size-4 ${s.nudge}`} />
          <span className="sr-only"> #{c.number} on GitHub (opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}

export function Terminal({ side, lines }: { side: "before" | "after"; lines: ShowcaseLine[] }) {
  return (
    <div className={s.term} data-side={side}>
      <p className={s.bar}>
        <span aria-hidden="true" className={s.dots} />
        {side === "before" ? "Before" : "After"}
      </p>
      <code className={s.code}>
        {lines.map((l, k) => (
          <span key={k} className={s.line} data-kind={l.kind} style={vars({ "--l": k })}>
            {l.kind === "ok" && <span className="sr-only">Works: </span>}
            {l.kind === "err" && <span className="sr-only">Fails: </span>}
            {l.text}
          </span>
        ))}
      </code>
    </div>
  );
}
