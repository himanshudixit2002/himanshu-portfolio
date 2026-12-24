"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Children, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Close } from "@/components/ui/icons";
import s from "./reel.module.css";

export type ReelItem = {
  /** The slide's id, used as the page's #hash. */
  id: string;
  label: string;
  sub: string;
  accent: string;
  status?: "merged" | "open" | "closed";
};

/** Set by ReelLink: the viewer was opened from this site, so Close can go back. */
export const FROM_SITE = "oss-reel-from-site";

const reducedMotion = () => document.documentElement.getAttribute("data-motion") === "reduce";

/**
 * Open-source work as a full-screen viewer. Every slide fills the screen and
 * snaps (CSS scroll snap), so on a phone it swipes like a reel: one pull
 * request at a time, dots down the side. From 1024px the same slides fill
 * the space beside an index of everything, with arrow keys and buttons to
 * move. The active slide is tracked with an IntersectionObserver; it drives
 * the counter, the progress line, the index and the #hash, so a slide can be
 * shared. Esc or Close goes back to the page it came from. Without
 * JavaScript the slides still scroll and snap.
 */
export function ReelViewer({ items, children }: { items: ReelItem[]; children: ReactNode }) {
  const slides = Children.toArray(children);
  const total = slides.length;
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLElement>(null);
  const router = useRouter();

  const go = useCallback(
    (i: number) => {
      const el = stage.current?.children[Math.max(0, Math.min(total - 1, i))] as HTMLElement | undefined;
      el?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
    },
    [total],
  );

  const close = useCallback(() => {
    if (sessionStorage.getItem(FROM_SITE)) {
      sessionStorage.removeItem(FROM_SITE);
      router.back();
    } else router.push("/#open-source");
  }, [router]);

  // The page behind stays put while the viewer is open.
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, []);

  // Open on the slide the #hash names, then let the keyboard scroll the stage.
  useEffect(() => {
    const start = items.findIndex((it) => `#${it.id}` === window.location.hash);
    if (start > 0) (stage.current?.children[start] as HTMLElement | undefined)?.scrollIntoView({ block: "start" });
    stage.current?.focus({ preventScroll: true });
    // Turn on the arrival motion a frame later, once the first slide is placed.
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, [items]);

  // Which slide is on screen.
  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { root, threshold: 0.55 },
    );
    Array.from(root.children).forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [total]);

  // Keep the current entry in view when the index is taller than the screen.
  useEffect(() => {
    const box = rail.current;
    const entry = box?.querySelector("[aria-current]");
    if (!box || !entry) return;
    const view = box.getBoundingClientRect();
    const { top, bottom } = entry.getBoundingClientRect();
    if (top < view.top) box.scrollTop += top - view.top - 24;
    else if (bottom > view.bottom) box.scrollTop += bottom - view.bottom + 24;
  }, [active]);

  // Keep the address on the slide being read, without adding history.
  useEffect(() => {
    const id = items[active]?.id;
    if (id) window.history.replaceState(window.history.state, "", `#${id}`);
  }, [active, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest("input, textarea, [contenteditable]")) return;
      const step: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, j: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1, k: -1 };
      if (e.key in step) {
        e.preventDefault();
        go(active + step[e.key]);
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        go(e.key === "Home" ? 0 : total - 1);
      } else if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, total, go, close]);

  const accent = items[active]?.accent ?? "#a371f7";

  return (
    <div className={s.viewer} data-ready={ready ? "" : undefined} style={{ "--accent": accent } as CSSProperties} data-xray="Full-screen viewer · CSS scroll snap · an IntersectionObserver tracks the slide">
      <div aria-hidden="true" className={s.progress}>
        <span style={{ scale: `${(active + 1) / total} 1` }} />
      </div>

      <header className={s.bar}>
        <p className="font-mono text-xs text-muted-inverse tabular-nums">
          <span className="text-fg-inverse">{String(active + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
          <span className="sr-only">: {items[active]?.label}</span>
        </p>
        <Link
          href="/#open-source"
          onClick={(e) => {
            e.preventDefault();
            close();
          }}
          className={s.close}
        >
          <Close className="size-5" />
          <span className="sr-only">Close and go back</span>
        </Link>
      </header>

      <nav ref={rail} aria-label="Slides" className={s.rail}>
        <p className="text-eyebrow text-[#c4a5ff]">Open source</p>
        <ol className={s.index}>
          {items.map((it, i) => (
            <li key={it.id}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === active ? "true" : undefined}
                className={s.entry}
                style={{ "--accent": it.accent } as CSSProperties}
              >
                <span aria-hidden="true" className={s.entryDot} data-status={it.status} />
                <span className="min-w-0">
                  <span className={s.entryLabel}>{it.label}</span>
                  <span className={s.entrySub}>{it.sub}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className={s.keys}>
          <kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Esc</kbd> to close
        </p>
      </nav>

      <div ref={stage} tabIndex={-1} className={s.stage} aria-label="Open-source contributions" role="region">
        {slides.map((slide, i) => (
          <section
            key={items[i]?.id ?? i}
            id={items[i]?.id}
            data-index={i}
            data-active={i === active ? "" : undefined}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${total}: ${items[i]?.label ?? ""}`}
            className={s.slide}
            style={{ "--accent": items[i]?.accent } as CSSProperties}
          >
            {slide}
          </section>
        ))}
      </div>

      <div aria-hidden="true" className={s.dots}>
        {items.map((it, i) => (
          <span key={it.id} data-on={i === active ? "" : undefined} />
        ))}
      </div>

      <div className={s.step}>
        <button type="button" onClick={() => go(active - 1)} disabled={active === 0} className={s.stepButton}>
          <ArrowUp className="size-5" />
          <span className="sr-only">Previous</span>
        </button>
        <button type="button" onClick={() => go(active + 1)} disabled={active === total - 1} className={s.stepButton}>
          <ArrowDown className="size-5" />
          <span className="sr-only">Next</span>
        </button>
      </div>
    </div>
  );
}

/** A link into the viewer that lets its Close button come back here. */
export function ReelLink({ href = "/open-source", className, style, children }: { href?: string; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <Link href={href} className={className} style={style} onClick={() => sessionStorage.setItem(FROM_SITE, "1")}>
      {children}
    </Link>
  );
}
