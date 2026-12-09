import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/app-shell";
import { RecipeDetail } from "@/components/recipe-detail";
import { getSessionUser } from "@/lib/auth";
import { getBookCounts, getRecipe } from "@/lib/recipes/data";
import { GuestCard } from "@/app/guest-pages";

export default async function RecipePage({ params }: PageProps<"/recipes/[id]">) {
  const { id } = await params;
  if (!(await getSessionUser())) return <GuestCard id={id} />;
  const [recipe, counts] = await Promise.all([getRecipe(id), getBookCounts().then((b) => b.counts)]);
  if (!recipe) notFound();
  return (
    <AppShell counts={counts}>
      <RecipeDetail recipe={recipe} />
    </AppShell>
  );
}
