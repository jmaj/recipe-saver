"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CategoryChips } from "@/components/category-chips";
import { BackIcon } from "@/components/icons";
import { SectionList } from "@/components/section-list";
import { TagEditor } from "@/components/tag-editor";
import { buttonGhost, buttonPrimary, buttonSecondary, field, label } from "@/components/ui";
import { countItems, type Category } from "@/lib/recipes/types";
import { textToSections } from "@/lib/recipes/validate";
import { removeRecipe, saveChanges } from "../actions";

type Editable = {
  id: string;
  title: string;
  sourceUrl: string;
  category: Category;
  tags: string[];
  note: string;
  ingredients: string;
  steps: string;
};

export function EditForm({
  recipe,
  tagCounts,
}: {
  recipe: Editable;
  tagCounts: { tag: string; count: number }[];
}) {
  const [category, setCategory] = useState(recipe.category);
  const [tags, setTags] = useState(recipe.tags);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();
  const cardHref = `/recipes/${recipe.id}`;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pt-3 pb-28 lg:px-8 lg:pt-6">
      <div className="flex flex-col gap-1">
        <Link href={cardHref} className="-ml-2 flex h-11 w-fit items-center gap-1 rounded-lg px-2 font-medium text-text-2 hover:text-ink">
          <BackIcon /> Back to the card
        </Link>
        <h1 className="text-[28px] font-bold">Edit recipe</h1>
      </div>

      <form
        id="edit"
        action={(formData) => startTransition(() => saveChanges(recipe.id, formData))}
        className="flex flex-col gap-10"
      >
        <Group title="Basics">
          <label className="flex flex-col gap-1.5">
            <span className={label}>Title</span>
            <input name="title" defaultValue={recipe.title} maxLength={200} className={`${field} h-11 font-semibold`} />
          </label>
          <CategoryChips value={category} onChange={setCategory} />
          <TagEditor tags={tags} onChange={setTags} tagCounts={tagCounts} />
        </Group>

        <Group title="Ingredients" hint="One per line. Start a line with # for a heading, like “# For the sauce”.">
          <ListEditor name="ingredients" initial={recipe.ingredients} rows={10} noun="ingredient" />
        </Group>

        <Group title="Steps" hint="Leave a blank line between steps. Start a line with # for a heading.">
          <ListEditor name="steps" initial={recipe.steps} rows={14} noun="step" spaced />
        </Group>

        <Group title="Note and link">
          <label className="flex flex-col gap-1.5">
            <span className={label}>Note</span>
            <textarea name="note" defaultValue={recipe.note} rows={3} maxLength={2000} placeholder="Anything to remember" className={`${field} py-2.5`} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={label}>Link to the original</span>
            <input name="sourceUrl" type="url" defaultValue={recipe.sourceUrl} className={`${field} h-11`} />
          </label>
        </Group>

        <input type="hidden" name="category" value={category} />
        <input type="hidden" name="tags" value={JSON.stringify(tags)} />
      </form>

      <section className="mt-2 flex flex-col gap-3 rounded-xl border border-danger/30 p-5">
        <div>
          <h2 className="text-base font-semibold">Delete this recipe</h2>
          <p className="text-sm text-text-2">It&apos;s removed from your book for good. This can&apos;t be undone.</p>
        </div>
        {confirmDelete ? (
          <div className="flex flex-wrap items-center gap-2" role="alert">
            <span className="mr-1 text-sm font-semibold">Are you sure?</span>
            <button
              type="button"
              disabled={pending}
              onClick={() => startTransition(() => removeRecipe(recipe.id))}
              className="inline-flex h-11 items-center rounded-lg bg-danger px-4 text-[15px] font-semibold text-on-ink hover:opacity-90 disabled:opacity-60"
            >
              Yes, delete it
            </button>
            <button type="button" onClick={() => setConfirmDelete(false)} className={buttonSecondary}>
              Keep it
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex h-11 w-fit items-center rounded-lg border border-danger/40 px-4 text-[15px] font-semibold text-danger hover:bg-danger/5"
          >
            Delete recipe
          </button>
        )}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-canvas/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:left-60">
        <div className="mx-auto flex max-w-3xl items-center justify-end gap-2 lg:px-4">
          <Link href={cardHref} className={buttonGhost}>
            Cancel
          </Link>
          <button type="submit" form="edit" disabled={pending} className={`${buttonPrimary} flex-1 sm:flex-none`}>
            {pending ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </main>
  );
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-5">
      <legend className="mb-1 flex w-full flex-col gap-0.5 border-b border-line pb-3">
        <span className="text-lg font-semibold tracking-[-0.01em]">{title}</span>
        {hint ? <span className="text-sm text-muted">{hint}</span> : null}
      </legend>
      {children}
    </fieldset>
  );
}

// Plain text you can type freely, with a live preview of how it will read.
function ListEditor({ name, initial, rows, noun, spaced = false }: { name: string; initial: string; rows: number; noun: string; spaced?: boolean }) {
  const [text, setText] = useState(initial);
  const [preview, setPreview] = useState(false);
  const sections = textToSections(text, spaced);
  const count = countItems(sections);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="tabular text-sm text-muted">
          {count} {count === 1 ? noun : `${noun}s`}
        </span>
        <div className="flex rounded-lg border border-line p-0.5" role="group" aria-label={`${noun}s view`}>
          {(["Write", "Preview"] as const).map((mode) => {
            const selected = (mode === "Preview") === preview;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={selected}
                onClick={() => setPreview(mode === "Preview")}
                className={`h-11 rounded-md px-3.5 text-sm font-medium lg:h-9 ${selected ? "bg-ink text-on-ink" : "text-text-2 hover:text-ink"}`}
              >
                {mode}
              </button>
            );
          })}
        </div>
      </div>
      <textarea
        name={name}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={rows}
        spellCheck
        className={`${field} py-3 text-[15px] leading-[1.7] ${preview ? "hidden" : ""}`}
      />
      {preview ? (
        <div className="min-h-32 rounded-lg border border-line bg-subtle p-4">
          {count > 0 ? <SectionList sections={sections} ordered={spaced} /> : <p className="text-sm text-muted">Nothing yet.</p>}
        </div>
      ) : null}
    </div>
  );
}
