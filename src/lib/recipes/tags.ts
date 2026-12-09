import { CATEGORIES, type Category } from "./types";

export const TAG_LIMIT = 8;
export const TAG_MAX_LENGTH = 30;

// Sites stuff keywords with search words; these say nothing about a recipe.
const NOISE = new Set(["recipe", "recipes", "best", "easy", "homemade", "the best", "simple", "quick and easy"]);
// Category names repeat what the category chip already shows.
const CATEGORY_LIKE = new Set([
  ...CATEGORIES.map((c) => c.toLowerCase()),
  ...["main course", "main dish", "mains", "main", "desserts", "snacks", "sides", "drinks"],
]);

// Lowercase, so "Pasta" and "pasta" are one tag; drop noise, category
// names and anything too long to be a useful tag.
export function makeTags(candidates: string[], category: Category): string[] {
  const seen = new Set<string>();
  for (const raw of candidates) {
    const tag = raw
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/^(the )?best /, "")
      .replace(/ recipes?$/, "")
      .trim();
    if (!tag || tag.length > TAG_MAX_LENGTH || NOISE.has(tag) || CATEGORY_LIKE.has(tag)) continue;
    if (tag === category.toLowerCase()) continue;
    seen.add(tag);
    if (seen.size === TAG_LIMIT) break;
  }
  return [...seen];
}
