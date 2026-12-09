"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { insertRecipe } from "@/lib/recipes/data";
import { extractUrl, fetchRecipePage } from "@/lib/recipes/fetch-page";
import { parseRecipePage } from "@/lib/recipes/parse";
import type { RecipeDraft } from "@/lib/recipes/types";
import {
  readCategory,
  readSections,
  readTags,
  readText,
  readWebUrl,
} from "@/lib/recipes/validate";

export type ReadResult =
  | { status: "read"; draft: RecipeDraft }
  | { status: "failed"; reason: string; draft: RecipeDraft }
  | { status: "bad-link" };

export async function readRecipe(input: string): Promise<ReadResult> {
  await getCurrentUser();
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
  const sourceUrl = readWebUrl(formData.get("sourceUrl"));
  if (!sourceUrl) throw new Error("The recipe link is missing.");

  const category = readCategory(formData.get("category"));
  const ingredients = readSections(formData.get("ingredients"));
  const steps = readSections(formData.get("steps"));
  const title = readText(formData.get("title"), 200);

  await insertRecipe({
    sourceUrl,
    title,
    photoUrl: readWebUrl(formData.get("photoUrl")),
    ingredients,
    steps,
    category,
    tags: readTags(formData.get("tags"), category),
    note: readText(formData.get("note"), 2000),
    // Worked out here, not taken from the form.
    incomplete: !title || ingredients.length === 0 || steps.length === 0,
  });

  redirect(`/?saved=${encodeURIComponent(category)}`);
}
