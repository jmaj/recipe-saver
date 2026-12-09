export const CATEGORIES = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Dessert",
  "Snack",
  "Side",
  "Drink",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && (CATEGORIES as readonly string[]).includes(value);
}

// A list that may be split under headings, such as "For the sauce".
export type Section = { section: string | null; items: string[] };

export type RecipeDraft = {
  sourceUrl: string;
  title: string | null;
  photoUrl: string | null;
  ingredients: Section[];
  steps: Section[];
  category: Category;
  tags: string[];
  // Missing any of title, ingredients or steps.
  incomplete: boolean;
  missing: string[];
};

export function countItems(sections: Section[]) {
  return sections.reduce((total, s) => total + s.items.length, 0);
}
