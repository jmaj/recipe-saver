"use server";

import { redirect } from "next/navigation";
import { deleteRecipe, getRecipe, updateRecipe } from "@/lib/recipes/data";
import { changesFromForm } from "@/lib/recipes/from-form";

export async function saveChanges(id: string, formData: FormData) {
  const existing = await getRecipe(id);
  if (!existing) throw new Error("That recipe doesn't exist any more.");
  await updateRecipe(id, changesFromForm(formData, existing));
  redirect(`/recipes/${id}`);
}

export async function removeRecipe(id: string) {
  await deleteRecipe(id);
  redirect("/?deleted=1");
}
