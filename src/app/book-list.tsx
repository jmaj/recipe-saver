"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RecipeRow } from "@/components/recipe-row";
import type { Recipe } from "@/lib/recipes/data";
import { CATEGORIES, type Category } from "@/lib/recipes/types";

// Search and filter happen on the phone: one person's book is small enough
// to hold in full, and it keeps typing instant.
export function BookList({ recipes }: { recipes: Recipe[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | null>(null);

  const counts = useMemo(() => {
    const map = new Map<Category, number>();
    for (const r of recipes) map.set(r.category, (map.get(r.category) ?? 0) + 1);
    return map;
  }, [recipes]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = recipes.filter((r) => {
    if (category && r.category !== category) return false;
    if (words.length === 0) return true;
    const haystack = [r.title ?? "", ...r.tags, r.sourceUrl].join(" ").toLowerCase();
    return words.every((w) => haystack.includes(w));
  });

  return (
    <div className="flex flex-col gap-3">
      <label className="relative">
        <span className="sr-only">Search titles and tags</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search titles and tags"
          className="h-13 w-full rounded-2xl border border-line bg-surface pr-3.5 pl-11 text-base"
        />
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 fill-none stroke-muted stroke-2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </label>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Category">
        <Chip selected={category === null} onClick={() => setCategory(null)}>
          All
        </Chip>
        {CATEGORIES.filter((c) => counts.has(c)).map((c) => (
          <Chip key={c} selected={category === c} onClick={() => setCategory(category === c ? null : c)}>
            {c} <span className="opacity-70">{counts.get(c)}</span>
          </Chip>
        ))}
      </div>

      {shown.length > 0 ? (
        <ul className="flex flex-col gap-2.5">
          {shown.map((recipe) => (
            <li key={recipe.id}>
              <Link href={`/recipes/${recipe.id}`} className="block">
                <RecipeRow recipe={recipe} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-8 text-center">
          <h2 className="font-serif text-xl">
            {query ? <>Nothing matches &quot;{query}&quot;</> : <>Nothing in {category}</>}
          </h2>
          <p className="text-muted">
            {category ? `Search looks at titles and tags in ${category}. ` : "Search looks at titles and tags. "}
            Try a shorter word.
          </p>
          {category ? (
            <button type="button" onClick={() => setCategory(null)} className="h-11 font-semibold text-accent">
              Search all categories
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`h-11 shrink-0 rounded-full border px-4 text-[15px] ${
        selected ? "border-ink bg-ink text-bg" : "border-line bg-surface"
      }`}
    >
      {children}
    </button>
  );
}
