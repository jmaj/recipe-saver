// Turns the save and edit forms into a recipe. Used on the server for accounts
// and in the browser for guests, so both follow the same rules.
import type { NewRecipe, Recipe } from "./book";
import { missingParts } from "./types";
import { readCategory, readSections, readTags, readText, readWebUrl, textToSections } from "./validate";

// Builds a recipe from untrusted fields, or null without a usable link.
// `incomplete` is always worked out here, never taken from the input.
export function readNewRecipe(get: (field: string) => unknown): NewRecipe | null {
  const sourceUrl = readWebUrl(get("sourceUrl"));
  if (!sourceUrl) return null;
  const category = readCategory(get("category"));
  const title = readText(get("title"), 200);
  const ingredients = readSections(get("ingredients"));
  const steps = readSections(get("steps"));
  return {
    sourceUrl,
    title,
    photoUrl: readWebUrl(get("photoUrl")),
    ingredients,
    steps,
    category,
    tags: readTags(get("tags"), category),
    note: readText(get("note"), 2000),
    incomplete: missingParts({ title, ingredients, steps }).length > 0,
  };
}

export function newRecipeFromForm(formData: FormData): NewRecipe {
  const recipe = readNewRecipe((field) => formData.get(field));
  if (!recipe) throw new Error("The recipe link is missing.");
  return recipe;
}

export function changesFromForm(formData: FormData, existing: Recipe): NewRecipe {
  const category = readCategory(formData.get("category"));
  const title = readText(formData.get("title"), 200);
  const ingredients = textToSections(formData.get("ingredients"));
  const steps = textToSections(formData.get("steps"), true);
  return {
    sourceUrl: readWebUrl(formData.get("sourceUrl")) ?? existing.sourceUrl,
    title,
    photoUrl: existing.photoUrl,
    ingredients,
    steps,
    category,
    tags: readTags(formData.get("tags"), category),
    note: readText(formData.get("note"), 2000),
    incomplete: missingParts({ title, ingredients, steps }).length > 0,
  };
}
