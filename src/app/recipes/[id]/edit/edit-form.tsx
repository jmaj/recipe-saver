"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CategoryChips } from "@/components/category-chips";
import { TagEditor } from "@/components/tag-editor";
import type { Category } from "@/lib/recipes/types";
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

const field = "rounded-xl border border-line bg-surface px-3.5 text-base font-normal";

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

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 pt-5 pb-28">
      <Link href={`/recipes/${recipe.id}`} className="flex h-11 w-fit items-center gap-1.5 text-[15px]">
        <span aria-hidden>←</span> Card
      </Link>
      <h1 className="font-serif text-3xl">Edit recipe</h1>

      <form
        id="edit"
        action={(formData) => startTransition(() => saveChanges(recipe.id, formData))}
        className="flex flex-col gap-5"
      >
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Title
          <input name="title" defaultValue={recipe.title} maxLength={200} className={`h-12 font-serif text-lg ${field}`} />
        </label>
        <CategoryChips value={category} onChange={setCategory} />
        <TagEditor tags={tags} onChange={setTags} tagCounts={tagCounts} />
        <TextList name="ingredients" label="Ingredients" value={recipe.ingredients} rows={8} />
        <TextList name="steps" label="Steps" value={recipe.steps} rows={10} />
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Note
          <textarea name="note" defaultValue={recipe.note} rows={3} maxLength={2000} className={`py-3 ${field}`} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Link to the original
          <input name="sourceUrl" type="url" defaultValue={recipe.sourceUrl} className={`h-12 ${field}`} />
        </label>
        <input type="hidden" name="category" value={category} />
        <input type="hidden" name="tags" value={JSON.stringify(tags)} />
      </form>

      <section className="mt-4 flex flex-col gap-3 border-t border-line pt-5">
        {confirmDelete ? (
          <>
            <p>Delete this recipe? It can&apos;t be undone.</p>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => startTransition(() => removeRecipe(recipe.id))}
                className="h-12 flex-1 rounded-xl border border-accent font-semibold text-accent"
              >
                Yes, delete it
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="h-12 flex-1 rounded-xl border border-line">
                Keep it
              </button>
            </div>
          </>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)} className="h-12 w-fit font-semibold text-accent underline">
            Delete recipe
          </button>
        )}
      </section>

      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-4">
          <button
            type="submit"
            form="edit"
            disabled={pending}
            className="h-13 flex-1 rounded-xl bg-accent font-semibold text-accent-ink disabled:opacity-60"
          >
            {pending ? "Saving…" : "Save changes"}
          </button>
          <Link href={`/recipes/${recipe.id}`} className="flex h-13 items-center px-2 font-semibold underline">
            Cancel
          </Link>
        </div>
      </div>
    </main>
  );
}

function TextList({ name, label, value, rows }: { name: string; label: string; value: string; rows: number }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold">
      {label}
      <textarea name={name} defaultValue={value} rows={rows} className={`py-3 leading-relaxed ${field}`} />
      <span className="font-normal text-muted">
        One per line. Start a line with # for a heading, like &quot;# For the sauce&quot;.
      </span>
    </label>
  );
}
