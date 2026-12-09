// Rebuilds recipes sent from a guest's browser before they go into an account.
// The browser isn't trusted, so every field goes through the same checks as
// the save form, and anything unusable is dropped.
import type { NewRecipe } from "./book";
import { parseBook } from "./guest-store";
import { readCategory, readSections, readTags, readText, readWebUrl } from "./validate";

// Small enough to stay well under the server's request size limit.
export const MOVE_BATCH = 50;

export function cleanMovedRecipes(input: unknown, now = new Date()): { id: string; recipe: NewRecipe & { createdAt: string } }[] {
  if (!Array.isArray(input)) return [];
  return parseBook(JSON.stringify(input.slice(0, MOVE_BATCH))).flatMap((r) => {
    const sourceUrl = readWebUrl(r.sourceUrl);
    if (!sourceUrl) return [];
    const category = readCategory(r.category);
    const title = readText(r.title, 200);
    const ingredients = readSections(r.ingredients);
    const steps = readSections(r.steps);
    const saved = new Date(r.createdAt);
    const createdAt = Number.isNaN(saved.getTime()) || saved > now ? now.toISOString() : saved.toISOString();
    return [
      {
        id: r.id,
        recipe: {
          sourceUrl,
          title,
          photoUrl: readWebUrl(r.photoUrl),
          ingredients,
          steps,
          category,
          tags: readTags(r.tags, category),
          note: readText(r.note, 2000),
          incomplete: !title || ingredients.length === 0 || steps.length === 0,
          createdAt,
        },
      },
    ];
  });
}
