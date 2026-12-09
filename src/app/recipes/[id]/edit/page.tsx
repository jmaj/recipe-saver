import { notFound } from "next/navigation";
import { getRecipe, getTagCounts } from "@/lib/recipes/data";
import { sectionsToText } from "@/lib/recipes/validate";
import { EditForm } from "./edit-form";

export default async function EditPage({ params }: PageProps<"/recipes/[id]/edit">) {
  const { id } = await params;
  const [recipe, tagCounts] = await Promise.all([getRecipe(id), getTagCounts()]);
  if (!recipe) notFound();

  return (
    <EditForm
      recipe={{
        id: recipe.id,
        title: recipe.title ?? "",
        sourceUrl: recipe.sourceUrl,
        category: recipe.category,
        tags: recipe.tags,
        note: recipe.note ?? "",
        ingredients: sectionsToText(recipe.ingredients),
        steps: sectionsToText(recipe.steps),
      }}
      tagCounts={tagCounts}
    />
  );
}
