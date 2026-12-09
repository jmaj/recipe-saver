"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { LeftoverGuestRecipes } from "@/components/move-guest-recipes";
import { useRecipeActions } from "@/components/recipe-actions";
import { RecipeCard } from "@/components/recipe-card";
import { buttonPrimary, buttonSecondary } from "@/components/ui";
import type { CategoryCounts, Recipe } from "@/lib/recipes/book";
import { CATEGORIES, type Category } from "@/lib/recipes/types";

export type Flash =
  | { kind: "saved"; category: Category }
  | { kind: "deleted" }
  | { kind: "moved"; count: number }
  | { kind: "welcome" }
  | { kind: "account-deleted" }
  | null;

// Search runs on the device: one person's book is small enough to hold in full,
// and it keeps typing instant. The category comes from the address, so the
// sidebar, the chips and the back button agree.
export function BookView({
  recipes,
  counts,
  active,
  flash = null,
}: {
  recipes: Recipe[];
  counts: CategoryCounts;
  active: Category | null;
  flash?: Flash;
}) {
  const [query, setQuery] = useState("");
  const { guest } = useRecipeActions();
  const searchRef = useRef<HTMLInputElement>(null);

  // "/" or Ctrl/⌘K jumps to search on a keyboard.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const inCategory = active ? recipes.filter((r) => r.category === active) : recipes;
  const shown = inCategory.filter((r) => {
    if (words.length === 0) return true;
    const haystack = [r.title ?? "", ...r.tags, r.sourceUrl].join(" ").toLowerCase();
    return words.every((w) => haystack.includes(w));
  });

  return (
    <main className="flex flex-1 flex-col pb-28 lg:pb-12">
      {/* Phone header */}
      <header className="flex items-center justify-between px-4 pt-5 lg:hidden">
        <div>
          <h1 className="text-2xl font-bold">{active ?? "Your book"}</h1>
          <p className="tabular text-sm text-muted">
            {inCategory.length} {inCategory.length === 1 ? "recipe" : "recipes"}
          </p>
        </div>
        {guest ? (
          <Link href="/sign-in" className="flex h-11 items-center rounded-lg px-3 text-sm font-semibold text-text-2 hover:bg-subtle">
            Sign in
          </Link>
        ) : (
          <Link href="/account" className="flex h-11 items-center rounded-lg px-3 text-sm font-semibold text-text-2 hover:bg-subtle">
            Account
          </Link>
        )}
      </header>

      {/* Search bar: sticky on both sizes */}
      <div className="sticky top-0 z-10 border-b border-transparent bg-canvas/90 px-4 py-3 backdrop-blur lg:border-line lg:px-8 lg:py-4">
        <label className="relative block lg:max-w-xl">
          <span className="sr-only">Search titles and tags</span>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={active ? `Search ${active}` : "Search titles and tags"}
            className="h-11 w-full rounded-lg border border-line bg-subtle pr-14 pl-10 text-[15px] placeholder:text-muted transition-colors hover:border-line-strong focus:bg-canvas"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-line bg-canvas px-1.5 font-sans text-xs text-muted lg:block">
            ⌘K
          </kbd>
        </label>
      </div>

      {/* Phone category chips */}
      <nav aria-label="Categories" className="flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
        <Chip href="/" selected={active === null} label="All" count={counts.total} />
        {CATEGORIES.filter((c) => counts.byCategory[c] > 0 || c === active).map((c) => (
          <Chip key={c} href={`/?category=${c}`} selected={active === c} label={c} count={counts.byCategory[c]} />
        ))}
      </nav>

      <div className="flex flex-col gap-4 px-4 pt-4 lg:px-8 lg:pt-6">
        <div className="hidden items-baseline justify-between lg:flex">
          <h1 className="text-[28px] font-bold">{active ?? "All recipes"}</h1>
          <p className="tabular text-sm text-muted">
            {shown.length === inCategory.length ? inCategory.length : `${shown.length} of ${inCategory.length}`}{" "}
            {inCategory.length === 1 ? "recipe" : "recipes"}
          </p>
        </div>

        {flash ? (
          <p role="status" className="flex items-center gap-2 rounded-lg border border-line bg-good-soft px-3.5 py-2.5 text-sm font-medium text-ink">
            <span className="flex size-5 items-center justify-center rounded-full bg-good text-on-good">
              <CheckIcon className="size-3.5" />
            </span>
            {flashText(flash)}
          </p>
        ) : null}

        {guest ? null : <LeftoverGuestRecipes />}

        {guest && recipes.length > 0 ? (
          <p className="text-sm text-muted lg:hidden">
            Saved on this device only.{" "}
            <Link href="/create-account" className="font-medium text-text-2 underline underline-offset-4">
              Create an account
            </Link>{" "}
            to keep them on any device.
          </p>
        ) : null}

        {recipes.length === 0 ? (
          <EmptyBook guest={guest} />
        ) : shown.length === 0 ? (
          <NoMatches query={query} active={active} onClear={() => setQuery("")} />
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 2xl:grid-cols-4">
            {shown.map((recipe) => (
              <li key={recipe.id}>
                <RecipeCard recipe={recipe} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Phone: the main action floats within thumb reach */}
      <Link
        href="/save"
        className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 inline-flex h-14 items-center gap-2 rounded-full bg-ink pr-5 pl-4 font-semibold text-on-ink shadow-[0_8px_24px_rgb(15_23_42/0.24)] hover:bg-ink-hover lg:hidden"
      >
        <PlusIcon /> Save a recipe
      </Link>
      <footer className="px-4 pt-10 text-center lg:hidden">
        <Link href="/what-we-store" className="inline-flex min-h-11 items-center text-sm text-muted underline-offset-4 hover:underline">
          What we store
        </Link>
      </footer>
    </main>
  );
}

function Chip({ href, selected, label, count }: { href: string; selected: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={selected ? "page" : undefined}
      className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors ${
        selected ? "border-ink bg-ink text-on-ink" : "border-line bg-canvas text-text-2 hover:border-line-strong"
      }`}
    >
      {label} <span className={`tabular text-xs ${selected ? "opacity-70" : "text-muted"}`}>{count}</span>
    </Link>
  );
}

function flashText(flash: NonNullable<Flash>) {
  switch (flash.kind) {
    case "saved":
      return `Saved to ${flash.category}`;
    case "deleted":
      return "Recipe deleted";
    case "moved":
      return `Moved ${flash.count} ${flash.count === 1 ? "recipe" : "recipes"} to your account`;
    case "welcome":
      return "Your account is ready";
    case "account-deleted":
      return "Your account and its recipes were deleted";
  }
}

function EmptyBook({ guest }: { guest: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line-strong px-6 py-14 text-center">
      <h2 className="text-xl font-semibold">{guest ? "Start your recipe book" : "Your book is empty"}</h2>
      <p className="max-w-sm text-text-2">
        Paste a recipe link, or share a recipe page to Recipe Saver from Chrome on your phone.
      </p>
      {guest ? (
        <p className="max-w-sm text-sm text-muted">
          No account needed. Recipes are saved on this device, so clearing your browser&apos;s data removes them.
        </p>
      ) : null}
      <Link href="/save" className={`${buttonPrimary} mt-2`}>
        <PlusIcon className="size-[18px]" /> Save your first recipe
      </Link>
    </div>
  );
}

function NoMatches({ query, active, onClear }: { query: string; active: Category | null; onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line-strong px-6 py-14 text-center">
      <h2 className="text-xl font-semibold">
        {query ? <>Nothing matches &ldquo;{query}&rdquo;</> : <>Nothing in {active} yet</>}
      </h2>
      <p className="max-w-sm text-text-2">
        {query
          ? `Search looks at titles and tags${active ? ` in ${active}` : ""}. Try a shorter word.`
          : `Recipes you save as ${active} will show up here.`}
      </p>
      <div className="mt-2 flex gap-2">
        {query ? (
          <button type="button" onClick={onClear} className={buttonSecondary}>
            Clear search
          </button>
        ) : null}
        {active ? (
          <Link href="/" className={buttonSecondary}>
            {query ? "Search all recipes" : "See all recipes"}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
