"use client";

import { CATEGORIES, type Category } from "@/lib/recipes/types";

export function CategoryChips({
  value,
  onChange,
  hint,
}: {
  value: Category;
  onChange: (category: Category) => void;
  hint?: string;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-semibold">Category</legend>
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const selected = category === value;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(category)}
              className={`h-11 rounded-full lg:h-10 border px-3.5 text-sm font-medium transition-colors ${
                selected
                  ? "border-ink bg-ink text-on-ink"
                  : "border-line bg-canvas text-text-2 hover:border-line-strong hover:text-ink"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
      {hint ? <p className="text-sm text-muted">{hint}</p> : null}
    </fieldset>
  );
}
