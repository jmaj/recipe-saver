import "server-only";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, isCategory, type Category, type Section } from "./types";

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

type Row = {
  id: string;
  source_url: string;
  title: string | null;
  photo_url: string | null;
  ingredients: Section[];
  steps: Section[];
  category: string;
  tags: string[];
  note: string | null;
  incomplete: boolean;
  created_at: string;
};

function fromRow(row: Row): Recipe {
  return {
    id: row.id,
    sourceUrl: row.source_url,
    title: row.title,
    photoUrl: row.photo_url,
    ingredients: row.ingredients ?? [],
    steps: row.steps ?? [],
    category: isCategory(row.category) ? row.category : "Other",
    tags: row.tags ?? [],
    note: row.note,
    incomplete: row.incomplete,
    createdAt: row.created_at,
  };
}

// Every function checks the signed-in user first. Row level security in the
// database also limits each user to their own rows.
export async function listRecipes(): Promise<Recipe[]> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("recipes")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Couldn't load recipes: ${error.message}`);
  return (data as Row[]).map(fromRow);
}

export async function getTagCounts(): Promise<{ tag: string; count: number }[]> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("recipes").select("tags");
  if (error) throw new Error(`Couldn't load tags: ${error.message}`);
  const counts = new Map<string, number>();
  for (const row of data as { tags: string[] }[]) {
    for (const tag of row.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export async function insertRecipe(recipe: NewRecipe): Promise<void> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("recipes").insert({
    user_id: user.id,
    source_url: recipe.sourceUrl,
    title: recipe.title,
    photo_url: recipe.photoUrl,
    ingredients: recipe.ingredients,
    steps: recipe.steps,
    category: recipe.category,
    tags: recipe.tags,
    note: recipe.note,
    incomplete: recipe.incomplete,
  });
  if (error) throw new Error(`Couldn't save the recipe: ${error.message}`);
}

export async function getRecipe(id: string): Promise<Recipe | null> {
  await getCurrentUser();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("recipes").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Couldn't load the recipe: ${error.message}`);
  return data ? fromRow(data as Row) : null;
}

export async function updateRecipe(id: string, recipe: NewRecipe): Promise<void> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error, count } = await supabase
    .from("recipes")
    .update(
      {
        source_url: recipe.sourceUrl,
        title: recipe.title,
        photo_url: recipe.photoUrl,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
        category: recipe.category,
        tags: recipe.tags,
        note: recipe.note,
        incomplete: recipe.incomplete,
      },
      { count: "exact" },
    )
    .eq("id", id);
  if (error) throw new Error(`Couldn't save your changes: ${error.message}`);
  if (count === 0) throw new Error("That recipe doesn't exist any more.");
}

export async function deleteRecipe(id: string): Promise<void> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("recipes").delete().eq("id", id);
  if (error) throw new Error(`Couldn't delete the recipe: ${error.message}`);
}

export type CategoryCounts = { total: number; byCategory: Record<Category, number> };

export async function getCategoryCounts(): Promise<CategoryCounts> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("recipes").select("category");
  if (error) throw new Error(`Couldn't load your categories: ${error.message}`);
  return countCategories((data ?? []).map((r) => (isCategory(r.category) ? r.category : "Other")));
}

export function countCategories(categories: Category[]): CategoryCounts {
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  for (const c of categories) byCategory[c] += 1;
  return { total: categories.length, byCategory };
}
