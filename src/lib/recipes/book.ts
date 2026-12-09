// Recipe shapes and counts shared by the browser (guests) and the server (accounts).
import { CATEGORIES, type Category, type Section } from "./types";

export type Recipe = {
  id: string;
  sourceUrl: string;
  title: string | null;
  photoUrl: string | null;
  ingredients: Section[];
  steps: Section[];
  category: Category;
  tags: string[];
  note: string | null;
  incomplete: boolean;
  createdAt: string;
};

export type NewRecipe = Omit<Recipe, "id" | "createdAt">;

export type CategoryCounts = { total: number; byCategory: Record<Category, number> };
export type TagCount = { tag: string; count: number };

export function countCategories(categories: Category[]): CategoryCounts {
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  for (const c of categories) byCategory[c] += 1;
  return { total: categories.length, byCategory };
}

// Most-used first, so suggestions put your usual tags on top.
export function countTags(tagLists: string[][]): TagCount[] {
  const counts = new Map<string, number>();
  for (const tags of tagLists) {
    for (const tag of tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
