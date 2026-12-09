"use client";

import { CATEGORIES, type Category } from "@/lib/recipes/types";

export function CategoryChips({
  value,
  onChange,
}: {
  value: Category;
  onChange: (category: Category) => void;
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
              className={`h-11 rounded-full border px-4 text-[15px] ${
                selected ? "border-ink bg-ink text-bg" : "border-line bg-surface"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
