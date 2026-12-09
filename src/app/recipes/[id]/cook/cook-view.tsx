"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { countItems, type Section } from "@/lib/recipes/types";

const SIZES = [
  { label: "Normal text", text: "text-[22px]", button: "text-sm" },
  { label: "Large text", text: "text-[26px]", button: "text-lg" },
  { label: "Largest text", text: "text-[31px]", button: "text-2xl" },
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
  const [size, setSize] = useState(0);
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState<string | null>(null);
  const awake = useScreenAwake();
  const total = countItems(ingredients);
  const host = (() => {
    try {
      return new URL(sourceUrl).hostname.replace(/^www\./, "");
    } catch {
      return sourceUrl;
    }
  })();
  // Step numbers carry on across headings.
  const firstNumber = steps.map((_, i) => 1 + countItems(steps.slice(0, i)));

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 pb-16">
      <nav className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-2 border-b border-line bg-bg/95 px-4 py-2 backdrop-blur">
        <Link href={`/recipes/${id}`} className="flex h-11 items-center gap-1.5 text-[15px]">
          <span aria-hidden>←</span> Card
        </Link>
        <span className="flex items-center gap-1.5 text-sm text-muted" aria-live="polite">
          <span className={`size-2 rounded-full ${awake ? "bg-good" : "bg-line"}`} aria-hidden />
          {awake ? "Screen stays on" : "Screen may turn off"}
        </span>
        <div className="flex overflow-hidden rounded-xl border border-line" role="group" aria-label="Text size">
          {SIZES.map((s, i) => (
            <button
              key={s.label}
              type="button"
              aria-label={s.label}
              aria-pressed={size === i}
              onClick={() => setSize(i)}
              className={`flex size-11 items-center justify-center font-serif ${s.button} ${
                size === i ? "bg-ink text-bg" : "bg-surface"
              }`}
            >
              A
            </button>
          ))}
        </div>
      </nav>

      <h1 className="font-serif text-3xl leading-tight">{title}</h1>

      <div className={`grid gap-8 md:grid-cols-[2fr_3fr] ${SIZES[size].text} leading-snug`}>
        {total > 0 ? (
          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold tracking-wider text-muted uppercase">Ingredients</h2>
            {ingredients.map((section, si) => (
              <div key={si} className="flex flex-col">
                {section.section ? <h3 className="mt-3 mb-1 text-base font-semibold">{section.section}</h3> : null}
                <ul>
                  {section.items.map((item, ii) => {
                    const key = `${si}-${ii}`;
                    const isTicked = ticked.has(key);
                    return (
                      <li key={key} className="border-b border-line">
                        <label className="flex min-h-14 cursor-pointer items-start gap-3.5 py-3">
                          <input
                            type="checkbox"
                            checked={isTicked}
                            onChange={() =>
                              setTicked((prev) => {
                                const next = new Set(prev);
                                if (next.has(key)) next.delete(key);
                                else next.add(key);
                                return next;
                              })
                            }
                            className="mt-1 size-[34px] shrink-0 accent-good"
                          />
                          <span className={isTicked ? "text-muted line-through" : ""}>{item}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            <div className="mt-2 flex items-center justify-between text-base">
              <span className="text-muted">
                {ticked.size} of {total} ticked
              </span>
              <button
                type="button"
                onClick={() => setTicked(new Set())}
                className="h-11 rounded-xl border border-line bg-surface px-4 font-semibold"
              >
                Clear ticks
              </button>
            </div>
          </section>
        ) : null}

        {countItems(steps) > 0 ? (
          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold tracking-wider text-muted uppercase">Steps</h2>
            <p className="text-base text-muted">Tap a step to keep your place.</p>
            {steps.map((section, si) => (
              <div key={si} className="flex flex-col gap-1">
                {section.section ? <h3 className="mt-3 text-base font-semibold">{section.section}</h3> : null}
                <ol className="flex flex-col gap-1">
                  {section.items.map((item, ii) => {
                    const key = `${si}-${ii}`;
                    const stepNumber = firstNumber[si] + ii;
                    const here = current === key;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          aria-current={here ? "step" : undefined}
                          onClick={() => setCurrent(here ? null : key)}
                          className={`flex w-full gap-4 rounded-2xl py-3 pr-3 pl-3 text-left ${
                            here ? "border-l-4 border-accent bg-surface shadow-sm" : ""
                          }`}
                        >
                          <span className="w-8 shrink-0 font-serif text-accent">{stepNumber}</span>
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

      <p className="text-sm text-muted">
        From {host} ·{" "}
        <a href={sourceUrl} target="_blank" rel="noreferrer noopener" className="text-accent underline">
          Open the original
        </a>
      </p>
    </main>
  );
}
