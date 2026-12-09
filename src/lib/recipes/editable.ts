// The edit form's fields, made from a saved recipe. Shared by the server
// (accounts) and the browser (guests).
import type { Recipe } from "./book";
import type { Category } from "./types";
import { sectionsToText } from "./validate";

export type Editable = {
  id: string;
  title: string;
  sourceUrl: string;
  category: Category;
  tags: string[];
  note: string;
  ingredients: string;
  steps: string;
};

export function toEditable(recipe: Recipe): Editable {
  return {
    id: recipe.id,
    title: recipe.title ?? "",
    sourceUrl: recipe.sourceUrl,
    category: recipe.category,
    tags: recipe.tags,
    note: recipe.note ?? "",
    ingredients: sectionsToText(recipe.ingredients),
    steps: sectionsToText(recipe.steps, true),
  };
}
