// A guest's recipe book, kept in this browser's storage. Nothing is sent to
// the server. Clearing the browser's data removes it.
import type { NewRecipe, Recipe } from "./book";
import { isCategory, type Section } from "./types";

export const GUEST_KEY = "recipe-saver.guest-book.v1";
const CHANGE_EVENT = "recipe-saver:guest-book";

export class GuestStorageError extends Error {}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null; // Storage can be switched off, e.g. in some private windows.
  }
}

// The raw text, so React can tell when the book changed.
export function readRaw(): string | null {
  return storage()?.getItem(GUEST_KEY) ?? null;
}

export function parseBook(raw: string | null): Recipe[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value
      .map(cleanRecipe)
      .filter((r): r is Recipe => r !== null)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

// Storage can be edited by hand, so each recipe is checked on the way in.
function cleanRecipe(value: unknown): Recipe | null {
  if (!value || typeof value !== "object") return null;
  const r = value as Record<string, unknown>;
  if (typeof r.id !== "string" || typeof r.sourceUrl !== "string" || typeof r.createdAt !== "string") return null;
  const text = (v: unknown) => (typeof v === "string" ? v : null);
  const sections = (v: unknown): Section[] =>
    Array.isArray(v)
      ? v
          .filter((s) => s && typeof s === "object" && Array.isArray(s.items))
          .map((s) => ({ section: text(s.section), items: s.items.filter((i: unknown) => typeof i === "string") }))
      : [];
  return {
    id: r.id,
    sourceUrl: r.sourceUrl,
    title: text(r.title),
    photoUrl: text(r.photoUrl),
    ingredients: sections(r.ingredients),
    steps: sections(r.steps),
    category: isCategory(r.category) ? r.category : "Other",
    tags: Array.isArray(r.tags) ? r.tags.filter((t): t is string => typeof t === "string") : [],
    note: text(r.note),
    incomplete: r.incomplete === true,
    createdAt: r.createdAt,
  };
}

function write(recipes: Recipe[]) {
  const store = storage();
  if (!store) throw new GuestStorageError("This browser isn't letting Recipe Saver save anything. Private windows sometimes block it.");
  try {
    store.setItem(GUEST_KEY, JSON.stringify(recipes));
  } catch {
    throw new GuestStorageError("This browser's storage for Recipe Saver is full, so the recipe wasn't saved.");
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function listGuestRecipes(): Recipe[] {
  return parseBook(readRaw());
}

export function getGuestRecipe(id: string): Recipe | null {
  return listGuestRecipes().find((r) => r.id === id) ?? null;
}

export function addGuestRecipe(recipe: NewRecipe, now = new Date()): Recipe {
  const saved: Recipe = { ...recipe, id: crypto.randomUUID(), createdAt: now.toISOString() };
  write([saved, ...listGuestRecipes()]);
  return saved;
}

export function updateGuestRecipe(id: string, recipe: NewRecipe): void {
  const book = listGuestRecipes();
  const existing = book.find((r) => r.id === id);
  if (!existing) throw new Error("That recipe doesn't exist any more.");
  write(book.map((r) => (r.id === id ? { ...recipe, id, createdAt: existing.createdAt } : r)));
}

export function removeGuestRecipe(id: string): void {
  removeGuestRecipes([id]);
}

export function removeGuestRecipes(ids: string[]): void {
  const gone = new Set(ids);
  write(listGuestRecipes().filter((r) => !gone.has(r.id)));
}

// For React's useSyncExternalStore: changes from this tab and from other tabs.
export function subscribeGuestBook(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === GUEST_KEY || e.key === null) onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
