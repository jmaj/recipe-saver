import { BookView } from "@/app/book-view";
import { GuestSave } from "@/app/guest-pages";
import { AppShell } from "@/components/shell/app-shell";
import { getSessionUser } from "@/lib/auth";
import { countCategories, countTags } from "@/lib/recipes/book";
import { listRecipes } from "@/lib/recipes/data";
import { SaveFlow } from "./save-flow";

export default async function SavePage({ searchParams }: PageProps<"/save">) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value) ?? "";
  // Android's share sheet may put the link in "url" or inside "text".
  const shared = [first(params.url), first(params.text)].join(" ").trim();
  if (!(await getSessionUser())) return <GuestSave sharedText={shared} />;
  const recipes = await listRecipes();
  const counts = countCategories(recipes.map((r) => r.category));
  const tagCounts = countTags(recipes.map((r) => r.tags));

  return (
    <>
      {/* On a desktop the book stays visible behind the dialog, so you keep your place. */}
      <div inert className="hidden lg:contents">
        <AppShell counts={counts} active={null}>
          <BookView recipes={recipes} counts={counts} active={null} />
        </AppShell>
      </div>
      <SaveFlow sharedText={shared} tagCounts={tagCounts} />
    </>
  );
}
