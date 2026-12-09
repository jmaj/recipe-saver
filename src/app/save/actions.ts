"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { insertRecipe } from "@/lib/recipes/data";
import { extractUrl, fetchRecipePage } from "@/lib/recipes/fetch-page";
import { parseRecipePage } from "@/lib/recipes/parse";
import { checkReadAllowance } from "@/lib/recipes/read-limit";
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

  // Fair use: past the limit you can still save the link and fill it in later.
  const allowance = await checkReadAllowance();
  if (allowance !== "allowed") {
    return { status: "failed", reason: allowance === "limited" ? LIMITED : UNAVAILABLE, draft: emptyDraft(url) };
  }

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

// The save screen adds that the link is safe and can be saved as an incomplete card.
const LIMITED = "You've read 30 recipe pages in the last hour, which is the limit for now. Try again in an hour.";
const UNAVAILABLE = "Reading recipe pages is switched off on this site right now.";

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
