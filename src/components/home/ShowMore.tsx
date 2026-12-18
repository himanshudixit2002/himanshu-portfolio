"use client";

import { Children, useRef, useState, type CSSProperties, type ReactNode } from "react";
import s from "./oss.module.css";

type Props = {
  /** Cards shown before anyone asks for more. */
  initial: number;
  /** Cards each "Show more" adds. */
  step: number;
  /** What the list is called, for screen readers. */
  label: string;
  /** The link under the list once everything is showing. */
  footer?: ReactNode;
  children?: ReactNode;
};

/**
 * A list that opens a few cards at a time: no infinite scroll, a button
 * that says how many come next. Every card is in the HTML; CSS hides the
 * later ones only once scripts run (html[data-js]), so without JavaScript
 * the whole list shows. New cards rise in, and focus moves to the first of
 * them so keyboard and screen-reader users land on what just opened.
 */
export function ShowMore({ initial, step, label, footer, children }: Props) {
  const items = Children.toArray(children);
  const total = items.length;
  const [shown, setShown] = useState(Math.min(initial, total));
  const [fresh, setFresh] = useState(-1);
  const list = useRef<HTMLOListElement>(null);

  const more = () => {
    const from = shown;
    setShown(Math.min(shown + step, total));
    setFresh(from);
    // Wait for the cards to be shown, then move focus to the first new one.
    requestAnimationFrame(() => list.current?.querySelectorAll<HTMLElement>(":scope > li")[from]?.focus({ preventScroll: true }));
  };

  const less = () => {
    setShown(Math.min(initial, total));
    setFresh(-1);
    list.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const next = Math.min(step, total - shown);

  return (
    <>
      <ol ref={list} aria-label={label} className={s.list}>
        {items.map((item, i) => (
          <li
            key={i}
            tabIndex={-1}
            className={s.slot}
            data-later={i >= initial || undefined}
            data-open={i < shown || undefined}
            data-fresh={fresh >= 0 && i >= fresh && i < shown ? "" : undefined}
            style={{ "--k": Math.max(0, i - fresh) } as CSSProperties}
          >
            {item}
          </li>
        ))}
      </ol>

      {total > initial && (
        <div className="needs-js mt-8 flex flex-col items-center gap-3">
          <p aria-live="polite" className="font-mono text-xs text-dim-inverse tabular-nums">
            Showing {shown} of {total}
          </p>
          <div className={s.meter} aria-hidden="true">
            <span style={{ scale: `${shown / total} 1` }} />
          </div>
          {next > 0 ? (
            <button type="button" onClick={more} className={s.more}>
              Show {next} more
              <span aria-hidden="true" className={s.chev} />
            </button>
          ) : (
            <button type="button" onClick={less} className={s.more} data-less="">
              Show fewer
              <span aria-hidden="true" className={s.chev} />
            </button>
          )}
        </div>
      )}
      {footer}
    </>
  );
}
