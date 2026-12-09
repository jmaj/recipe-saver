"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { CategoryChips } from "@/components/category-chips";
import { DialogPanel } from "@/components/dialog-panel";
import { AlertIcon, CheckIcon, LinkIcon, PhotoIcon } from "@/components/icons";
import { SectionList } from "@/components/section-list";
import { TagEditor } from "@/components/tag-editor";
import { buttonGhost, buttonPrimary, buttonSecondary, field, label } from "@/components/ui";
import { hostOf } from "@/lib/recipes/host";
import { extractUrl } from "@/lib/recipes/link";
import { countItems, type Category, type RecipeDraft } from "@/lib/recipes/types";
import { useRecipeActions } from "@/components/recipe-actions";
import { readRecipe } from "./actions";

type Stage =
  | { name: "enter"; error?: string }
  | { name: "reading"; url: string; found?: Found }
  | { name: "check"; draft: RecipeDraft }
  | { name: "incomplete"; draft: RecipeDraft; reason: string };

type Found = Record<(typeof PARTS)[number], boolean>;
const PARTS = ["Title", "Photo", "Ingredients", "Steps"] as const;

const BAD_LINK = "We couldn't find a web link in that. Paste the page's address, starting with https://";

// How long the ticks stay up once the page is read, so you see what was found.
const SHOW_FOUND_MS = 700;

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
    // Shared or pasted text often has words around the link; keep just the link.
    const url = extractUrl(input);
    if (!url) {
      setStage({ name: "enter", error: BAD_LINK });
      return;
    }
    setLink(url);
    setStage({ name: "reading", url });
    const result = await readRecipe(url);
    if (mine !== attempt.current) return; // Stopped or replaced meanwhile.
    if (result.status === "bad-link") {
      setStage({ name: "enter", error: BAD_LINK });
      return;
    }
    const d = result.draft;
    setStage({
      name: "reading",
      url,
      found: { Title: !!d.title, Photo: !!d.photoUrl, Ingredients: d.ingredients.length > 0, Steps: d.steps.length > 0 },
    });
    await new Promise((r) => setTimeout(r, SHOW_FOUND_MS));
    if (mine !== attempt.current) return;
    setStage(
      result.status === "failed"
        ? { name: "incomplete", draft: d, reason: result.reason }
        : { name: "check", draft: d },
    );
  }

  // A link shared from another app starts reading straight away.
  useEffect(() => {
    if (sharedText && !started.current) {
      started.current = true;
      void read(sharedText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stop(url: string) {
    attempt.current++;
    setStage({
      name: "incomplete",
      reason: "You stopped reading the page.",
      draft: {
        sourceUrl: url,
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
  }

  switch (stage.name) {
    case "enter":
      return <EnterLink link={link} setLink={setLink} error={stage.error} onRead={read} />;
    case "reading":
      return <Reading url={stage.url} found={stage.found} onStop={() => stop(stage.url)} />;
    case "check":
      return <CheckAndSave draft={stage.draft} tagCounts={tagCounts} />;
    case "incomplete":
      return <IncompleteCard draft={stage.draft} reason={stage.reason} />;
  }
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
    <DialogPanel
      title="Save a recipe"
      footer={
        <div className="flex justify-end gap-2">
          <Link href="/" className={buttonGhost}>
            Cancel
          </Link>
          <button type="submit" form="enter-link" className={`${buttonPrimary} flex-1 lg:flex-none`}>
            Read the page
          </button>
        </div>
      }
    >
      <form
        id="enter-link"
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (link.trim()) onRead(link.trim());
          else input.current?.focus();
        }}
      >
        <label htmlFor="link" className={label}>
          Recipe link
        </label>
        <div
          className={`flex h-14 items-center gap-2 rounded-lg border bg-canvas pr-1.5 pl-3.5 lg:h-13 transition-colors focus-within:outline-2 focus-within:outline-ink ${
            error ? "border-danger" : "border-line hover:border-line-strong"
          }`}
        >
          <LinkIcon className="size-[18px] text-muted" />
          <input
            id="link"
            ref={input}
            type="text"
            inputMode="url"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://"
            aria-invalid={error ? true : undefined}
            aria-describedby="link-help"
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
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
            className="h-11 rounded-md border border-line bg-subtle px-3.5 text-sm font-semibold hover:border-line-strong lg:h-10"
          >
            Paste
          </button>
        </div>
        {error ? (
          <p id="link-help" role="alert" className="flex items-center gap-1.5 text-sm text-danger">
            <AlertIcon className="size-4" /> {error}
          </p>
        ) : (
          <p id="link-help" className="text-sm text-muted">
            Recipe Saver reads the page and fills in the card. You check it before it&apos;s saved.
          </p>
        )}
      </form>
    </DialogPanel>
  );
}

function Reading({ url, found, onStop }: { url: string; found?: Found; onStop: () => void }) {
  return (
    <DialogPanel
      title="Reading the page"
      footer={
        <button type="button" onClick={onStop} className={`${buttonSecondary} w-full`}>
          Stop and keep just the link
        </button>
      }
    >
      <section aria-live="polite" className="flex flex-col gap-4">
        <p className="flex items-center gap-2 truncate text-sm text-text-2">
          <LinkIcon className="size-4 text-muted" /> {hostOf(url)}
        </p>
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {PARTS.map((part) => {
            const state = found ? (found[part] ? "found" : "missing") : "waiting";
            return (
              <li key={part} className="flex h-12 items-center gap-3 px-4 text-[15px]">
                {state === "waiting" ? (
                  <span className="size-5 animate-spin rounded-full border-2 border-line border-t-ink" aria-hidden />
                ) : state === "found" ? (
                  <span className="flex size-5 items-center justify-center rounded-full bg-good text-on-good">
                    <CheckIcon className="size-3.5" />
                  </span>
                ) : (
                  <span className="flex size-5 items-center justify-center rounded-full bg-warn-soft text-warn shadow-[0_0_0_1px_var(--warn-line)]">
                    <span className="h-0.5 w-2 rounded bg-current" />
                  </span>
                )}
                <span className={state === "waiting" ? "text-text-2" : "text-ink"}>{part}</span>
                <span className="ml-auto text-sm text-muted">
                  {state === "found" ? "Found" : state === "missing" ? "Not found" : ""}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-muted">Usually a few seconds. If it&apos;s slow, you can keep just the link and fill in the rest later.</p>
      </section>
    </DialogPanel>
  );
}

function Photo({ url, host }: { url: string | null; host: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-subtle">
      {url && !broken ? (
        // Linked from the recipe site, not copied; next/image would proxy it through our server.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="absolute inset-0 size-full object-cover" />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-muted">
          <PhotoIcon className="size-6" />
          <span className="text-xs">No photo</span>
        </div>
      )}
      <span className="absolute bottom-2 left-2 inline-flex max-w-[calc(100%-1rem)] items-center gap-1 truncate rounded-full bg-canvas/95 px-2.5 py-1 text-xs font-medium text-ink shadow-[0_0_0_1px_var(--line)]">
        {host}
      </span>
    </div>
  );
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
  const { saveNew } = useRecipeActions();
  const ingredientCount = countItems(draft.ingredients);
  const stepCount = countItems(draft.steps);

  return (
    <DialogPanel title="Check and save" footer={<SaveBar label={pending ? "Saving…" : `Save to ${category}`} pending={pending} />}>
      <form
        id="save-form"
        action={(formData) => startTransition(() => saveNew(formData))}
        className="flex flex-col gap-6"
      >
        {draft.incomplete ? (
          <p className="flex gap-2.5 rounded-lg border border-warn-line bg-warn-soft p-3 text-sm text-warn">
            <AlertIcon className="mt-0.5 size-4" />
            <span>
              <strong>Some of it is missing.</strong> We couldn&apos;t find the {draft.missing.join(" or ")}. You can
              add {draft.missing.length === 1 ? "it" : "them"} later.
            </span>
          </p>
        ) : null}
        <div className="grid gap-5 sm:grid-cols-[200px_1fr]">
          <Photo url={draft.photoUrl} host={hostOf(draft.sourceUrl)} />
          <label className="flex flex-col gap-1.5">
            <span className={label}>Title</span>
            <textarea
              name="title"
              rows={2}
              value={title}
              onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))}
              maxLength={200}
              className={`${field} resize-none py-2.5 text-lg font-semibold tracking-[-0.01em]`}
            />
          </label>
        </div>

        <CategoryChips value={category} onChange={setCategory} hint="Picked from the page. Tap another to change it." />
        <TagEditor tags={tags} onChange={setTags} tagCounts={tagCounts} />

        <details className="group rounded-xl border border-line">
          <summary className="flex h-12 cursor-pointer list-none items-center justify-between rounded-xl px-4 text-[15px] hover:bg-subtle">
            <span>
              <span className="tabular font-semibold">{ingredientCount}</span> ingredients ·{" "}
              <span className="tabular font-semibold">{stepCount}</span> steps
            </span>
            <span className="text-sm font-semibold text-accent group-open:hidden">Show</span>
            <span className="hidden text-sm font-semibold text-accent group-open:inline">Hide</span>
          </summary>
          <div className="flex flex-col gap-4 border-t border-line p-4">
            <h3 className="text-sm font-semibold">Ingredients</h3>
            <SectionList sections={draft.ingredients} />
            <h3 className="text-sm font-semibold">Steps</h3>
            <SectionList sections={draft.steps} ordered />
          </div>
        </details>

        <Hidden draft={draft} category={category} tags={tags} />
      </form>
    </DialogPanel>
  );
}

function IncompleteCard({ draft, reason }: { draft: RecipeDraft; reason: string }) {
  const [title, setTitle] = useState(draft.title ?? "");
  const [category, setCategory] = useState<Category>(draft.category);
  const [pending, startTransition] = useTransition();
  const { saveNew } = useRecipeActions();

  return (
    <DialogPanel
      title="We couldn't read this recipe"
      footer={<SaveBar label={pending ? "Saving…" : "Save incomplete card"} pending={pending} />}
    >
      <form
        id="save-form"
        action={(formData) => startTransition(() => saveNew(formData))}
        className="flex flex-col gap-6"
      >
        <div className="flex gap-3 rounded-lg border border-warn-line bg-warn-soft p-3.5 text-sm text-warn">
          <AlertIcon className="mt-0.5 size-4" />
          <p>
            <strong>{reason}</strong> Your link is safe: save it as an incomplete card and add the ingredients and
            steps when you have them.
          </p>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Title</span>
          <input
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            placeholder="What is it?"
            className={`${field} h-11 font-semibold`}
          />
        </label>
        <p className="flex items-center gap-2 text-sm">
          <LinkIcon className="size-4 text-muted" />
          <a href={draft.sourceUrl} target="_blank" rel="noreferrer noopener" className="flex min-h-11 items-center truncate text-accent underline-offset-4 hover:underline">
            {draft.sourceUrl}
          </a>
        </p>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Note</span>
          <textarea
            name="note"
            rows={3}
            maxLength={2000}
            placeholder="Anything to remember, like where you saw it"
            className={`${field} py-2.5`}
          />
        </label>
        <CategoryChips value={category} onChange={setCategory} />
        <Hidden draft={draft} category={category} tags={draft.tags} />
      </form>
    </DialogPanel>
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

function SaveBar({ label, pending }: { label: string; pending: boolean }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Link href="/" className={buttonGhost}>
        Don&apos;t save
      </Link>
      <button type="submit" form="save-form" disabled={pending} className={`${buttonPrimary} flex-1 lg:flex-none`}>
        {label}
      </button>
    </div>
  );
}
