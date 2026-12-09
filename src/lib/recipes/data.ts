import "server-only";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { countCategories, countTags, type CategoryCounts, type NewRecipe, type Recipe, type TagCount } from "./book";
import type { MovedRecipe } from "./move";
import { isCategory, type Section } from "./types";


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

function toRow(recipe: NewRecipe) {
  return {
    source_url: recipe.sourceUrl,
    title: recipe.title,
    photo_url: recipe.photoUrl,
    ingredients: recipe.ingredients,
    steps: recipe.steps,
    category: recipe.category,
    tags: recipe.tags,
    note: recipe.note,
    incomplete: recipe.incomplete,
  };
}

const isRecipeId = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

// Row level security limits each user to their own rows; checking the user
// first turns a signed-out request into a sign-in redirect, not an error.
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

export async function insertRecipe(recipe: NewRecipe): Promise<void> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("recipes").insert({ user_id: user.id, ...toRow(recipe) });
  if (error) throw new Error(`Couldn't save the recipe: ${error.message}`);
}

// Used when a guest's recipes move into their new account. Keeps when each
// recipe was first saved, so the book stays in the same order, and skips any
// already moved, so retrying after a lost response can't duplicate them.
export async function insertMovedRecipes(recipes: MovedRecipe[]): Promise<void> {
  if (recipes.length === 0) return;
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("recipes").upsert(
    recipes.map((recipe) => ({
      user_id: user.id,
      ...toRow(recipe),
      guest_id: recipe.guestId,
      created_at: recipe.createdAt,
    })),
    { onConflict: "user_id,guest_id", ignoreDuplicates: true },
  );
  if (error) throw new Error(`Couldn't move the recipes: ${error.message}`);
}

export async function getRecipe(id: string): Promise<Recipe | null> {
  await getCurrentUser();
  if (!isRecipeId(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("recipes").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Couldn't load the recipe: ${error.message}`);
  return data ? fromRow(data as Row) : null;
}

export async function updateRecipe(id: string, recipe: NewRecipe): Promise<void> {
  await getCurrentUser();
  if (!isRecipeId(id)) throw new Error("That recipe doesn't exist any more.");
  const supabase = await createClient();
  const { error, count } = await supabase.from("recipes").update(toRow(recipe), { count: "exact" }).eq("id", id);
  if (error) throw new Error(`Couldn't save your changes: ${error.message}`);
  if (count === 0) throw new Error("That recipe doesn't exist any more.");
}

export async function deleteRecipe(id: string): Promise<void> {
  await getCurrentUser();
  if (!isRecipeId(id)) return;
  const supabase = await createClient();
  const { error } = await supabase.from("recipes").delete().eq("id", id);
  if (error) throw new Error(`Couldn't delete the recipe: ${error.message}`);
}

// What the sidebar and the tag suggestions need, in one query.
export async function getBookCounts(): Promise<{ counts: CategoryCounts; tagCounts: TagCount[] }> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("recipes").select("category, tags");
  if (error) throw new Error(`Couldn't load your book: ${error.message}`);
  const rows = data as { category: string; tags: string[] | null }[];
  return {
    counts: countCategories(rows.map((r) => (isCategory(r.category) ? r.category : "Other"))),
    tagCounts: countTags(rows.map((r) => r.tags ?? [])),
  };
}
