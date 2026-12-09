import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell/app-shell";
import { getCategoryCounts, getRecipe, getTagCounts } from "@/lib/recipes/data";
import { sectionsToText } from "@/lib/recipes/validate";
import { EditForm } from "./edit-form";

export default async function EditPage({ params }: PageProps<"/recipes/[id]/edit">) {
  const { id } = await params;
  const [recipe, tagCounts, counts] = await Promise.all([getRecipe(id), getTagCounts(), getCategoryCounts()]);
  if (!recipe) notFound();

  return (
    <AppShell counts={counts}>
      <EditForm
        recipe={{
          id: recipe.id,
          title: recipe.title ?? "",
          sourceUrl: recipe.sourceUrl,
          category: recipe.category,
          tags: recipe.tags,
          note: recipe.note ?? "",
          ingredients: sectionsToText(recipe.ingredients),
          steps: sectionsToText(recipe.steps, true),
        }}
        tagCounts={tagCounts}
      />
    </AppShell>
  );
}
