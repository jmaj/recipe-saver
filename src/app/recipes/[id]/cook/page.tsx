import { notFound } from "next/navigation";
import { getRecipe } from "@/lib/recipes/data";
import { CookView } from "./cook-view";

export default async function CookPage({ params }: PageProps<"/recipes/[id]/cook">) {
  const { id } = await params;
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
