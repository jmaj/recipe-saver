"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckIcon, CloseIcon } from "@/components/icons";
import { buttonPrimary, buttonSecondary } from "@/components/ui";
import { hostOf } from "@/lib/recipes/host";
import { countItems, type Section } from "@/lib/recipes/types";

// Even the smallest size stays readable from the counter.
const SIZES = [
  { label: "S", name: "Small text", text: "text-[18px]" },
  { label: "M", name: "Medium text", text: "text-[22px]" },
  { label: "L", name: "Large text", text: "text-[27px]" },
];
type WakeLock = { release: () => Promise<void> };

// Keeps the screen on while this view is open, where the phone allows it.
function useScreenAwake() {
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    const wake = (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<WakeLock> } })
      .wakeLock;
    if (!wake) return;
    let lock: WakeLock | null = null;
    let cancelled = false;
    const request = async () => {
      try {
        lock = await wake.request("screen");
        if (!cancelled) setAwake(true);
      } catch {
        if (!cancelled) setAwake(false);
      }
    };
    // The phone drops the lock when the tab is hidden; ask again on return.
    const onVisible = () => {
      if (document.visibilityState === "visible") void request();
    };
    void request();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, []);
  return awake;
}

export function CookView({
  id,
  title,
  sourceUrl,
  ingredients,
  steps,
}: {
  id: string;
  title: string;
  sourceUrl: string;
  ingredients: Section[];
  steps: Section[];
}) {
  const [size, setSize] = useState(1);
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState<string | null>(null);
  const awake = useScreenAwake();
  const total = countItems(ingredients);
  // Step numbers carry on across headings.
  const firstNumber = steps.map((_, i) => 1 + countItems(steps.slice(0, i)));

  function toggle(key: string) {
    setTicked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  return (
    <main className="flex flex-1 flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-3 lg:px-8">
          <Link
            href={`/recipes/${id}`}
            aria-label="Leave cooking view"
            className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-line text-text-2 hover:bg-subtle hover:text-ink"
          >
            <CloseIcon />
          </Link>
          <p className="min-w-0 flex-1 truncate font-semibold tracking-[-0.01em]">{title}</p>
          <span
            aria-live="polite"
            className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium sm:inline-flex ${
              awake ? "bg-good-soft text-ink" : "bg-subtle text-muted"
            }`}
          >
            <span className={`size-1.5 rounded-full ${awake ? "bg-good" : "bg-faint"}`} aria-hidden />
            {awake ? "Screen stays on" : "Screen may turn off"}
          </span>
          <span className={`size-2.5 shrink-0 rounded-full sm:hidden ${awake ? "bg-good" : "bg-faint"}`} title={awake ? "Screen stays on" : "Screen may turn off"} aria-label={awake ? "Screen stays on" : "Screen may turn off"} role="img" />
          <div className="flex shrink-0 rounded-lg border border-line bg-subtle p-0.5" role="group" aria-label="Text size">
            {SIZES.map((s, i) => (
              <button
                key={s.label}
                type="button"
                aria-label={s.name}
                aria-pressed={size === i}
                onClick={() => setSize(i)}
                className={`flex size-11 items-center justify-center rounded-md lg:size-10 text-[15px] font-semibold transition-colors ${
                  size === i ? "bg-ink text-on-ink" : "text-text-2 hover:text-ink"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {total === 0 && countItems(steps) === 0 ? (
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
          <h1 className="text-2xl font-bold">Nothing to cook from yet</h1>
          <p className="text-text-2">This card has no ingredients or steps. Add them from the original page, then come back.</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Link href={`/recipes/${id}/edit`} className={buttonPrimary}>
              Add them
            </Link>
            <a href={sourceUrl} target="_blank" rel="noreferrer noopener" className={buttonSecondary}>
              Open the original
            </a>
          </div>
        </div>
      ) : null}

      <div className={`mx-auto grid w-full max-w-6xl gap-10 px-4 py-6 lg:grid-cols-[2fr_3fr] lg:gap-14 lg:px-8 lg:py-10 ${SIZES[size].text} leading-snug`}>
        {total > 0 ? (
          <section className="flex flex-col gap-3 lg:sticky lg:top-24 lg:self-start">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">Ingredients</h2>
              <span className="tabular text-sm text-muted">
                {ticked.size} of {total} ticked
              </span>
            </div>
            {ingredients.map((section, si) => (
              <div key={si} className="flex flex-col">
                {section.section ? <h3 className="mt-3 mb-1 text-base font-semibold">{section.section}</h3> : null}
                <ul className="flex flex-col divide-y divide-line">
                  {section.items.map((item, ii) => {
                    const key = `${si}-${ii}`;
                    const isTicked = ticked.has(key);
                    return (
                      <li key={key}>
                        <label className="flex min-h-14 cursor-pointer items-start gap-4 py-3">
                          <input type="checkbox" checked={isTicked} onChange={() => toggle(key)} className="peer sr-only" />
                          <span
                            aria-hidden
                            className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border-2 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
                              isTicked ? "border-good bg-good text-on-good" : "border-line-strong bg-canvas"
                            }`}
                          >
                            {isTicked ? <CheckIcon className="size-5" /> : null}
                          </span>
                          <span className={isTicked ? "text-muted line-through decoration-muted" : ""}>{item}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {ticked.size > 0 ? (
              <button
                type="button"
                onClick={() => setTicked(new Set())}
                className="mt-1 h-11 w-fit rounded-lg border border-line px-4 text-[15px] font-semibold text-text-2 hover:bg-subtle hover:text-ink"
              >
                Clear ticks
              </button>
            ) : null}
          </section>
        ) : null}

        {countItems(steps) > 0 ? (
          <section className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">Steps</h2>
              <span className="text-sm text-muted">Tap a step to keep your place</span>
            </div>
            {steps.map((section, si) => (
              <div key={si} className="flex flex-col gap-2">
                {section.section ? <h3 className="mt-3 text-base font-semibold">{section.section}</h3> : null}
                <ol className="flex flex-col gap-2">
                  {section.items.map((item, ii) => {
                    const key = `${si}-${ii}`;
                    const here = current === key;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          aria-current={here ? "step" : undefined}
                          onClick={() => setCurrent(here ? null : key)}
                          className={`flex w-full gap-4 rounded-xl border-l-4 py-4 pr-4 pl-3 text-left transition-colors ${
                            here ? "border-accent bg-accent-soft" : "border-transparent hover:bg-subtle"
                          }`}
                        >
                          <span className={`tabular w-8 shrink-0 font-bold ${here ? "text-accent" : "text-muted"}`}>
                            {firstNumber[si] + ii}
                          </span>
                          <span>{item}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </section>
        ) : null}
      </div>

      <p className="mx-auto w-full max-w-6xl px-4 pb-10 text-sm text-muted lg:px-8">
        From{" "}
        <a href={sourceUrl} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-11 items-center font-medium text-text-2 underline-offset-4 hover:underline">
          {hostOf(sourceUrl)}
        </a>
      </p>
    </main>
  );
}
