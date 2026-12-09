// Turns the save and edit forms into a recipe. Used on the server for accounts
// and in the browser for guests, so both follow the same rules.
import type { NewRecipe, Recipe } from "./book";
import { readCategory, readSections, readTags, readText, readWebUrl, textToSections } from "./validate";

export function newRecipeFromForm(formData: FormData): NewRecipe {
  const sourceUrl = readWebUrl(formData.get("sourceUrl"));
  if (!sourceUrl) throw new Error("The recipe link is missing.");
  const category = readCategory(formData.get("category"));
  const ingredients = readSections(formData.get("ingredients"));
  const steps = readSections(formData.get("steps"));
  const title = readText(formData.get("title"), 200);
  return {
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
  };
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
    incomplete: !title || ingredients.length === 0 || steps.length === 0,
  };
}
