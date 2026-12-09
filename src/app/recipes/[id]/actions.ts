"use server";

import { redirect } from "next/navigation";
import { deleteRecipe, getRecipe, updateRecipe } from "@/lib/recipes/data";
import { readCategory, readTags, readText, readWebUrl, textToSections } from "@/lib/recipes/validate";

export async function saveChanges(id: string, formData: FormData) {
  const existing = await getRecipe(id);
  if (!existing) throw new Error("That recipe doesn't exist any more.");

  const sourceUrl = readWebUrl(formData.get("sourceUrl")) ?? existing.sourceUrl;
  const category = readCategory(formData.get("category"));
  const title = readText(formData.get("title"), 200);
  const ingredients = textToSections(formData.get("ingredients"));
  const steps = textToSections(formData.get("steps"), true);

  await updateRecipe(id, {
    sourceUrl,
    title,
    photoUrl: existing.photoUrl,
    ingredients,
    steps,
    category,
    tags: readTags(formData.get("tags"), category),
    note: readText(formData.get("note"), 2000),
    incomplete: !title || ingredients.length === 0 || steps.length === 0,
  });
  redirect(`/recipes/${id}`);
}

export async function removeRecipe(id: string) {
  await deleteRecipe(id);
  redirect("/?deleted=1");
}
