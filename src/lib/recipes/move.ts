// Rebuilds recipes sent from a guest's browser before they go into an account.
// The browser isn't trusted, so every field goes through the same checks as
// the save form, and anything unusable is dropped.
import type { NewRecipe } from "./book";
import { readNewRecipe } from "./from-form";
import { parseBook } from "./guest-store";

// Small enough to stay well under the server's request size limit.
export const MOVE_BATCH = 50;

export type MovedRecipe = NewRecipe & { guestId: string; createdAt: string };

export function cleanMovedRecipes(input: unknown, now = new Date()): MovedRecipe[] {
  if (!Array.isArray(input)) return [];
  return parseBook(JSON.stringify(input.slice(0, MOVE_BATCH))).flatMap((r) => {
    const recipe = readNewRecipe((field) => r[field as keyof typeof r]);
    if (!recipe) return [];
    const saved = new Date(r.createdAt);
    const createdAt = Number.isNaN(saved.getTime()) || saved > now ? now.toISOString() : saved.toISOString();
    return [{ ...recipe, guestId: r.id, createdAt }];
  });
}
