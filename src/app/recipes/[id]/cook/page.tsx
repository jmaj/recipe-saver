import { notFound } from "next/navigation";
import { GuestCook } from "@/app/guest-pages";
import { getSessionUser } from "@/lib/auth";
import { getRecipe } from "@/lib/recipes/data";
import { CookView } from "./cook-view";

export default async function CookPage({ params }: PageProps<"/recipes/[id]/cook">) {
  const { id } = await params;
  if (!(await getSessionUser())) return <GuestCook id={id} />;
  const recipe = await getRecipe(id);
  if (!recipe) notFound();
  return (
    <CookView
      id={recipe.id}
      title={recipe.title ?? "Recipe"}
      sourceUrl={recipe.sourceUrl}
      ingredients={recipe.ingredients}
      steps={recipe.steps}
    />
  );
}
