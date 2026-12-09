"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { insertRecipe } from "@/lib/recipes/data";
import { extractUrl, fetchRecipePage } from "@/lib/recipes/fetch-page";
import { parseRecipePage } from "@/lib/recipes/parse";
import type { RecipeDraft } from "@/lib/recipes/types";
import { newRecipeFromForm } from "@/lib/recipes/from-form";

export type ReadResult =
  | { status: "read"; draft: RecipeDraft }
  | { status: "failed"; reason: string; draft: RecipeDraft }
  | { status: "bad-link" };

// Open to guests as well as accounts.
export async function readRecipe(input: string): Promise<ReadResult> {
  const url = extractUrl(input);
  if (!url) return { status: "bad-link" };

  const page = await fetchRecipePage(url);
  if (!page.ok) {
    return { status: "failed", reason: page.reason, draft: emptyDraft(url) };
  }
  const draft = parseRecipePage(page.html, url);
  if (draft.ingredients.length === 0 && draft.steps.length === 0) {
    return { status: "failed", reason: "We couldn't find a recipe on that page.", draft };
  }
  return { status: "read", draft };
}

function emptyDraft(url: string): RecipeDraft {
  return {
    sourceUrl: url,
    title: null,
    photoUrl: null,
    ingredients: [],
    steps: [],
    category: "Other",
    tags: [],
    incomplete: true,
    missing: ["title", "ingredients", "steps"],
  };
}

export async function saveRecipe(formData: FormData) {
  await getCurrentUser();
  const recipe = newRecipeFromForm(formData);
  await insertRecipe(recipe);
  redirect(`/?saved=${encodeURIComponent(recipe.category)}`);
}
