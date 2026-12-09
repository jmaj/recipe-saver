"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { CategoryChips } from "@/components/category-chips";
import { SectionList } from "@/components/section-list";
import { TagEditor } from "@/components/tag-editor";
import { countItems, type Category, type RecipeDraft } from "@/lib/recipes/types";
import { readRecipe, saveRecipe } from "./actions";

type Stage =
  | { name: "enter"; error?: string }
  | { name: "reading"; url: string }
  | { name: "check"; draft: RecipeDraft }
  | { name: "incomplete"; draft: RecipeDraft; reason: string };

export function SaveFlow({
  sharedText,
  tagCounts,
}: {
  sharedText: string;
  tagCounts: { tag: string; count: number }[];
}) {
  const [stage, setStage] = useState<Stage>({ name: "enter" });
  const [link, setLink] = useState(sharedText);
  const attempt = useRef(0);
  const started = useRef(false);

  async function read(input: string) {
    const mine = ++attempt.current;
    setStage({ name: "reading", url: input });
    const result = await readRecipe(input);
    if (mine !== attempt.current) return; // Stopped or replaced meanwhile.
    if (result.status === "bad-link") {
      setStage({ name: "enter", error: "That doesn't look like a web link. It should start with https://" });
    } else if (result.status === "failed") {
      setStage({ name: "incomplete", draft: result.draft, reason: result.reason });
    } else {
      setStage({ name: "check", draft: result.draft });
    }
  }

  // A link shared from another app starts reading straight away.
  useEffect(() => {
    if (sharedText && !started.current) {
      started.current = true;
      void read(sharedText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 py-5">
      <Link href="/" className="flex h-11 w-fit items-center gap-1.5 text-[15px]">
        <span aria-hidden>←</span> Book
      </Link>

      {stage.name === "enter" ? (
        <EnterLink link={link} setLink={setLink} error={stage.error} onRead={read} />
      ) : null}
      {stage.name === "reading" ? (
        <Reading
          url={stage.url}
          onStop={() => {
            attempt.current++;
            setStage({
              name: "incomplete",
              reason: "You stopped reading the page.",
              draft: {
                sourceUrl: stage.url,
                title: null,
                photoUrl: null,
                ingredients: [],
                steps: [],
                category: "Other",
                tags: [],
                incomplete: true,
                missing: ["title", "ingredients", "steps"],
              },
            });
          }}
        />
      ) : null}
      {stage.name === "check" ? <CheckAndSave draft={stage.draft} tagCounts={tagCounts} /> : null}
      {stage.name === "incomplete" ? (
        <IncompleteCard draft={stage.draft} reason={stage.reason} />
      ) : null}
    </main>
  );
}

function EnterLink({
  link,
  setLink,
  error,
  onRead,
}: {
  link: string;
  setLink: (value: string) => void;
  error?: string;
  onRead: (input: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (link.trim()) onRead(link.trim());
      }}
    >
      <h1 className="font-serif text-3xl">Save a recipe</h1>
      <label htmlFor="link" className="-mb-2 text-sm font-semibold">
        Recipe link
      </label>
      <div className="flex gap-2">
        <input
          id="link"
          ref={input}
          type="url"
          inputMode="url"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://…"
          className="h-13 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3.5 text-base"
        />
        <button
          type="button"
          onClick={async () => {
            try {
              setLink(await navigator.clipboard.readText());
            } catch {
              // No clipboard access: put the cursor in the box for a long-press paste.
              input.current?.focus();
            }
          }}
          className="h-13 rounded-xl border border-line bg-surface px-4 font-semibold"
        >
          Paste
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      ) : null}
      <button type="submit" className="h-13 rounded-xl bg-accent font-semibold text-accent-ink">
        Read the page
      </button>
    </form>
  );
}

function Reading({ url, onStop }: { url: string; onStop: () => void }) {
  let host = url;
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {}
  return (
    <section className="flex flex-col gap-4" aria-live="polite">
      <h1 className="font-serif text-3xl">Reading the page…</h1>
      <p className="-mt-2 truncate text-sm text-muted">{host}</p>
      <ul className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
        {["Title", "Photo", "Ingredients", "Steps", "Category and tags"].map((part) => (
          <li key={part} className="flex items-center gap-3 text-muted">
            <span className="size-5 animate-spin rounded-full border-2 border-line border-t-accent" aria-hidden />
            {part}
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted">This usually takes a few seconds. Taking too long? Keep just the link.</p>
      <button type="button" onClick={onStop} className="h-13 rounded-xl border border-line bg-surface font-semibold">
        Stop and save the link only
      </button>
    </section>
  );
}

function Photo({ url, host }: { url: string | null; host: string }) {
  const [broken, setBroken] = useState(false);
  if (!url || broken) {
    return (
      <div className="flex aspect-[16/9] items-center justify-center rounded-t-2xl border-b border-dashed border-line text-sm text-muted">
        No photo
      </div>
    );
  }
  return (
    <div className="relative">
      {/* Linked from the recipe site, not copied; next/image would proxy it through our server. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="aspect-[16/9] w-full rounded-t-2xl object-cover"
      />
      <span className="absolute bottom-2 left-2 rounded-md bg-black/70 px-2 py-0.5 text-xs text-white">
        Photo from {host}
      </span>
    </div>
  );
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function CheckAndSave({
  draft,
  tagCounts,
}: {
  draft: RecipeDraft;
  tagCounts: { tag: string; count: number }[];
}) {
  const [title, setTitle] = useState(draft.title ?? "");
  const [category, setCategory] = useState<Category>(draft.category);
  const [tags, setTags] = useState(draft.tags);
  const [pending, startTransition] = useTransition();
  const ingredientCount = countItems(draft.ingredients);
  const stepCount = countItems(draft.steps);

  return (
    <form
      action={(formData) => startTransition(() => saveRecipe(formData))}
      className="flex flex-col gap-6 pb-28"
    >
      <h1 className="sr-only">Check and save</h1>
      {draft.incomplete ? (
        <p className="rounded-xl border border-dashed border-warn-line bg-warn-soft p-3 text-sm text-warn">
          <strong>Incomplete.</strong> We couldn&apos;t find the {draft.missing.join(" or ")}. You can add
          {draft.missing.length === 1 ? " it" : " them"} later.
        </p>
      ) : null}
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <Photo url={draft.photoUrl} host={hostOf(draft.sourceUrl)} />
        <label className="flex flex-col gap-1.5 p-4 text-sm font-semibold">
          Title
          <input
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            className="h-12 rounded-xl border border-line bg-surface px-3.5 font-serif text-lg font-normal"
          />
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <CategoryChips value={category} onChange={setCategory} />
        <p className="text-sm text-muted">Picked from the page. Tap another to change it.</p>
      </div>

      <TagEditor tags={tags} onChange={setTags} tagCounts={tagCounts} />

      <details className="rounded-xl border border-line bg-surface">
        <summary className="flex h-13 cursor-pointer items-center justify-between px-4 font-semibold">
          {ingredientCount} ingredients, {stepCount} steps
          <span className="font-normal text-accent">Check</span>
        </summary>
        <div className="flex flex-col gap-4 border-t border-line p-4">
          <h2 className="font-semibold">Ingredients</h2>
          <SectionList sections={draft.ingredients} />
          <h2 className="font-semibold">Steps</h2>
          <SectionList sections={draft.steps} ordered />
        </div>
      </details>

      <Hidden draft={draft} category={category} tags={tags} />
      <SaveBar label={pending ? "Saving…" : `Save to ${category}`} pending={pending} />
    </form>
  );
}

function IncompleteCard({ draft, reason }: { draft: RecipeDraft; reason: string }) {
  const [title, setTitle] = useState(draft.title ?? "");
  const [category, setCategory] = useState<Category>(draft.category);
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={(formData) => startTransition(() => saveRecipe(formData))}
      className="flex flex-col gap-5 pb-28"
    >
      <h1 className="font-serif text-3xl">We couldn&apos;t read this recipe</h1>
      <p className="-mt-2 text-muted">
        {reason} Your link is still here: save it as an incomplete card and add the rest later.
      </p>
      <div className="flex flex-col gap-4 rounded-2xl border-2 border-dashed border-warn-line bg-warn-soft p-4">
        <span className="w-fit rounded-md border border-warn-line px-2 py-0.5 text-xs font-semibold text-warn">
          Incomplete
        </span>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Title
          <input
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            placeholder="What is it?"
            className="h-12 rounded-xl border border-line bg-surface px-3.5 font-serif text-lg font-normal"
          />
        </label>
        <p className="break-all text-sm">
          <a href={draft.sourceUrl} target="_blank" rel="noreferrer noopener" className="underline">
            {draft.sourceUrl}
          </a>
        </p>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Note
          <textarea
            name="note"
            rows={3}
            maxLength={2000}
            placeholder="Anything to remember, like where you saw it"
            className="rounded-xl border border-line bg-surface p-3.5 text-base font-normal"
          />
        </label>
      </div>
      <CategoryChips value={category} onChange={setCategory} />
      <Hidden draft={draft} category={category} tags={draft.tags} />
      <SaveBar label={pending ? "Saving…" : "Save incomplete card"} pending={pending} />
    </form>
  );
}

function Hidden({ draft, category, tags }: { draft: RecipeDraft; category: Category; tags: string[] }) {
  return (
    <>
      <input type="hidden" name="sourceUrl" value={draft.sourceUrl} />
      <input type="hidden" name="photoUrl" value={draft.photoUrl ?? ""} />
      <input type="hidden" name="ingredients" value={JSON.stringify(draft.ingredients)} />
      <input type="hidden" name="steps" value={JSON.stringify(draft.steps)} />
      <input type="hidden" name="category" value={category} />
      <input type="hidden" name="tags" value={JSON.stringify(tags)} />
    </>
  );
}

// Pinned to the bottom, within thumb reach on a phone.
function SaveBar({ label, pending }: { label: string; pending: boolean }) {
  return (
    <div className="fixed inset-x-0 bottom-0 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-xl items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="h-13 flex-1 rounded-xl bg-accent font-semibold text-accent-ink disabled:opacity-60"
        >
          {label}
        </button>
        <Link href="/" className="flex h-13 items-center px-2 font-semibold underline">
          Don&apos;t save
        </Link>
      </div>
    </div>
  );
}
