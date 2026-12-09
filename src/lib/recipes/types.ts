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

// The number of each section's first step: numbering carries on across headings.
export function stepStarts(sections: Section[]): number[] {
  return sections.map((_, i) => 1 + countItems(sections.slice(0, i)));
}

// A card is incomplete when any of these is missing.
export function missingParts(r: { title: string | null; ingredients: Section[]; steps: Section[] }): string[] {
  return [!r.title && "title", r.ingredients.length === 0 && "ingredients", r.steps.length === 0 && "steps"].filter(
    (part): part is string => Boolean(part),
  );
}

export function emptyDraft(sourceUrl: string): RecipeDraft {
  return {
    sourceUrl,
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
