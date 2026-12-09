import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { listRecipes } from "@/lib/recipes/data";
import { isCategory } from "@/lib/recipes/types";
import { BookList } from "./book-list";
import { signOut } from "./sign-in/actions";

export default async function BookPage({ searchParams }: PageProps<"/">) {
  await getCurrentUser();
  const [recipes, params] = await Promise.all([listRecipes(), searchParams]);
  const saved = typeof params.saved === "string" && isCategory(params.saved) ? params.saved : null;
  const deleted = params.deleted === "1";

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 pt-6 pb-28">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl">Recipe book</h1>
          <p className="text-sm text-muted">
            {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}
          </p>
        </div>
        <form action={signOut}>
          <button type="submit" className="h-11 px-2 text-sm text-muted underline">
            Sign out
          </button>
        </form>
      </header>

      {saved ? (
        <p role="status" className="rounded-xl bg-accent-soft px-4 py-3 text-[15px]">
          Saved to {saved}.
        </p>
      ) : null}

      {deleted ? (
        <p role="status" className="rounded-xl bg-accent-soft px-4 py-3 text-[15px]">
          Recipe deleted.
        </p>
      ) : null}

      {recipes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-8 text-center">
          <h2 className="font-serif text-xl">Your book is empty</h2>
          <p className="text-muted">Paste a recipe link, or share a page to Recipe Saver from Chrome.</p>
        </div>
      ) : (
        <BookList recipes={recipes} />
      )}

      <div className="fixed inset-x-0 bottom-0 px-4 pb-4">
        <Link
          href="/save"
          className="mx-auto flex h-14 max-w-2xl items-center justify-center rounded-2xl bg-accent text-lg font-semibold text-accent-ink shadow-lg"
        >
          + Save a link
        </Link>
      </div>
    </main>
  );
}
