import type { Recipe } from "@/lib/recipes/data";

export function RecipeRow({ recipe }: { recipe: Recipe }) {
  const incomplete = recipe.incomplete;
  return (
    <div
      className={`flex items-center gap-3.5 rounded-2xl p-2.5 ${
        incomplete ? "border-2 border-dashed border-warn-line bg-warn-soft" : "border border-line bg-surface"
      }`}
    >
      {recipe.photoUrl ? (
        // Linked from the recipe site, not copied.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={recipe.photoUrl}
          alt=""
          referrerPolicy="no-referrer"
          loading="lazy"
          className="size-18 shrink-0 rounded-xl bg-line object-cover"
        />
      ) : (
        <div className="flex size-18 shrink-0 items-center justify-center rounded-xl border border-dashed border-warn-line text-center text-xs text-warn">
          No photo
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-1">
        {incomplete ? (
          <span className="w-fit rounded-md border border-warn-line px-1.5 text-xs font-semibold text-warn">
            Incomplete
          </span>
        ) : null}
        <p className="font-serif text-lg leading-snug">{recipe.title ?? hostOf(recipe.sourceUrl)}</p>
        <p className="truncate text-sm text-muted">
          <span className="font-semibold text-ink">{recipe.category}</span>
          {recipe.tags.length > 0 ? ` · ${recipe.tags.join(", ")}` : ""}
        </p>
        {incomplete && recipe.note ? <p className="line-clamp-2 text-sm">{recipe.note}</p> : null}
      </div>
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
