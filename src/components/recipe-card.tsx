import Link from "next/link";
import { AlertIcon, PhotoIcon } from "@/components/icons";
import type { Recipe } from "@/lib/recipes/book";
import { hostOf } from "@/lib/recipes/host";

const VISIBLE_TAGS = 2;

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const extra = recipe.tags.length - VISIBLE_TAGS;
  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className={`group flex h-full flex-col overflow-hidden rounded-xl border bg-canvas transition-shadow hover:shadow-lift ${
        recipe.incomplete ? "border-warn-line" : "border-line"
      }`}
    >
      <div className="relative aspect-[4/3] shrink-0 overflow-hidden bg-subtle">
        {recipe.photoUrl ? (
          // Linked from the recipe site, not copied.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={recipe.photoUrl}
            alt=""
            referrerPolicy="no-referrer"
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-muted">
            <PhotoIcon className="size-6" />
            <span className="text-xs">No photo</span>
          </div>
        )}
        {recipe.incomplete ? (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-warn-soft px-2.5 py-1 text-xs font-semibold text-warn shadow-[0_0_0_1px_var(--warn-line)]">
            <AlertIcon className="size-3.5" /> Incomplete
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <h3 className="line-clamp-2 text-base leading-snug font-semibold tracking-[-0.01em] group-hover:underline group-hover:decoration-line-strong group-hover:underline-offset-4">
          {recipe.title ?? hostOf(recipe.sourceUrl)}
        </h3>
        <div className="mt-auto flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-on-ink">{recipe.category}</span>
          {recipe.tags.slice(0, VISIBLE_TAGS).map((tag) => (
            <span key={tag} className="max-w-[9rem] truncate rounded-full border border-line px-2.5 py-0.5 text-xs text-text-2">
              {tag}
            </span>
          ))}
          {extra > 0 ? (
            <span className="tabular rounded-full border border-line px-2 py-0.5 text-xs text-muted" title={recipe.tags.slice(VISIBLE_TAGS).join(", ")}>
              +{extra}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
