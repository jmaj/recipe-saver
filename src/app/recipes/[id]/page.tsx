import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionList } from "@/components/section-list";
import { getRecipe } from "@/lib/recipes/data";
import { countItems } from "@/lib/recipes/types";

export default async function RecipePage({ params }: PageProps<"/recipes/[id]">) {
  const { id } = await params;
  const recipe = await getRecipe(id);
  if (!recipe) notFound();

  const host = new URL(recipe.sourceUrl).hostname.replace(/^www\./, "");
  const canCook = countItems(recipe.ingredients) > 0 || countItems(recipe.steps) > 0;

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 pt-5 pb-28">
      <nav className="flex items-center justify-between">
        <Link href="/" className="flex h-11 items-center gap-1.5 text-[15px]">
          <span aria-hidden>←</span> Book
        </Link>
        <Link href={`/recipes/${recipe.id}/edit`} className="flex h-11 items-center px-2 font-semibold text-accent">
          Edit
        </Link>
      </nav>

      {recipe.photoUrl ? (
        // Linked from the recipe site, not copied.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={recipe.photoUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="aspect-[16/9] w-full rounded-2xl bg-line object-cover"
        />
      ) : null}

      <header className="flex flex-col gap-2">
        {recipe.incomplete ? (
          <span className="w-fit rounded-md border border-warn-line bg-warn-soft px-2 py-0.5 text-xs font-semibold text-warn">
            Incomplete
          </span>
        ) : null}
        <h1 className="font-serif text-3xl leading-tight">{recipe.title ?? host}</h1>
        <p className="text-muted">
          <span className="font-semibold text-ink">{recipe.category}</span>
          {recipe.tags.length > 0 ? ` · ${recipe.tags.join(", ")}` : ""}
        </p>
      </header>

      {recipe.note ? (
        <p className="rounded-xl border border-line bg-surface p-4 whitespace-pre-line">{recipe.note}</p>
      ) : null}

      {countItems(recipe.ingredients) > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold tracking-wider text-muted uppercase">Ingredients</h2>
          <SectionList sections={recipe.ingredients} />
        </section>
      ) : null}
      {countItems(recipe.steps) > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold tracking-wider text-muted uppercase">Steps</h2>
          <SectionList sections={recipe.steps} ordered />
        </section>
      ) : null}
      {recipe.incomplete ? (
        <p className="text-muted">
          Missing something? <Link href={`/recipes/${recipe.id}/edit`} className="font-semibold text-accent underline">Add it</Link>.
        </p>
      ) : null}

      <p className="text-sm text-muted">
        From {host} ·{" "}
        <a href={recipe.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-accent underline">
          Open the original
        </a>
      </p>

      {canCook ? (
        <div className="fixed inset-x-0 bottom-0 px-4 pb-4">
          <Link
            href={`/recipes/${recipe.id}/cook`}
            className="mx-auto flex h-14 max-w-2xl items-center justify-center rounded-2xl bg-accent text-lg font-semibold text-accent-ink shadow-lg"
          >
            Cook
          </Link>
        </div>
      ) : null}
    </main>
  );
}
