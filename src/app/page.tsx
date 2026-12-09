import { GuestBook } from "@/app/guest-pages";
import { AppShell } from "@/components/shell/app-shell";
import { getSessionUser } from "@/lib/auth";
import { countCategories, listRecipes } from "@/lib/recipes/data";
import { isCategory } from "@/lib/recipes/types";
import { BookView, type Flash } from "./book-view";

export default async function BookPage({ searchParams }: PageProps<"/">) {
  const [user, params] = await Promise.all([getSessionUser(), searchParams]);
  const active = typeof params.category === "string" && isCategory(params.category) ? params.category : null;
  const flash: Flash =
    typeof params.saved === "string" && isCategory(params.saved)
      ? { kind: "saved", category: params.saved }
      : params.deleted === "1"
        ? { kind: "deleted" }
        : null;
  if (!user) return <GuestBook active={active} flash={flash} />;

  const recipes = await listRecipes();
  const counts = countCategories(recipes.map((r) => r.category));

  return (
    <AppShell counts={counts} active={active}>
      <BookView recipes={recipes} counts={counts} active={active} flash={flash} />
    </AppShell>
  );
}
