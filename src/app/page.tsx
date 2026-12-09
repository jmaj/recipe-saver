import { AppShell } from "@/components/shell/app-shell";
import { countCategories, listRecipes } from "@/lib/recipes/data";
import { isCategory } from "@/lib/recipes/types";
import { BookView, type Flash } from "./book-view";

export default async function BookPage({ searchParams }: PageProps<"/">) {
  const [recipes, params] = await Promise.all([listRecipes(), searchParams]);
  const active = typeof params.category === "string" && isCategory(params.category) ? params.category : null;
  const flash: Flash =
    typeof params.saved === "string" && isCategory(params.saved)
      ? { kind: "saved", category: params.saved }
      : params.deleted === "1"
        ? { kind: "deleted" }
        : null;
  const counts = countCategories(recipes.map((r) => r.category));

  return (
    <AppShell counts={counts} active={active}>
      <BookView recipes={recipes} counts={counts} active={active} flash={flash} />
    </AppShell>
  );
}
