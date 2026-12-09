import { beforeEach, describe, expect, it } from "vitest";
import type { NewRecipe } from "./book";

// A small stand-in for the browser's storage.
class MemoryStorage {
  data = new Map<string, string>();
  full = false;
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) {
    if (this.full) throw new Error("QuotaExceededError");
    this.data.set(key, value);
  }
  removeItem(key: string) { this.data.delete(key); }
}
const memory = new MemoryStorage();
const events: string[] = [];
Object.assign(globalThis, {
  window: {
    localStorage: memory,
    dispatchEvent: (e: Event) => events.push(e.type),
    addEventListener: () => {},
    removeEventListener: () => {},
  },
});

const store = await import("./guest-store");

const pancakes: NewRecipe = {
  sourceUrl: "https://example.test/pancakes",
  title: "Pancakes",
  photoUrl: null,
  ingredients: [{ section: null, items: ["flour", "milk"] }],
  steps: [{ section: null, items: ["Mix", "Cook"] }],
  category: "Breakfast",
  tags: ["quick"],
  note: null,
  incomplete: false,
};

describe("guest recipe book", () => {
  beforeEach(() => {
    memory.data.clear();
    memory.full = false;
    events.length = 0;
  });

  it("starts empty", () => {
    expect(store.listGuestRecipes()).toEqual([]);
  });

  it("saves a recipe and keeps it, newest first", () => {
    const first = store.addGuestRecipe(pancakes, new Date("2026-12-01T10:00:00Z"));
    const second = store.addGuestRecipe({ ...pancakes, title: "Waffles" }, new Date("2026-12-02T10:00:00Z"));
    expect(first.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(store.listGuestRecipes().map((r) => r.title)).toEqual(["Waffles", "Pancakes"]);
    expect(store.getGuestRecipe(second.id)?.title).toBe("Waffles");
    expect(events).toEqual(["recipe-saver:guest-book", "recipe-saver:guest-book"]);
  });

  it("edits a recipe without changing when it was saved", () => {
    const saved = store.addGuestRecipe(pancakes);
    store.updateGuestRecipe(saved.id, { ...pancakes, title: "Fluffy pancakes" });
    const edited = store.getGuestRecipe(saved.id);
    expect(edited?.title).toBe("Fluffy pancakes");
    expect(edited?.createdAt).toBe(saved.createdAt);
  });

  it("refuses to edit a recipe that's gone", () => {
    expect(() => store.updateGuestRecipe("missing", pancakes)).toThrow("doesn't exist");
  });

  it("deletes a recipe", () => {
    const saved = store.addGuestRecipe(pancakes);
    store.removeGuestRecipe(saved.id);
    expect(store.listGuestRecipes()).toEqual([]);
  });

  it("says so plainly when storage is full", () => {
    memory.full = true;
    expect(() => store.addGuestRecipe(pancakes)).toThrow(store.GuestStorageError);
  });

  it("ignores broken or hand-edited storage instead of crashing", () => {
    expect(store.parseBook("not json")).toEqual([]);
    expect(store.parseBook('{"a":1}')).toEqual([]);
    const book = store.parseBook(
      JSON.stringify([
        { id: "x" },
        { id: "y", sourceUrl: "https://example.test", createdAt: "2026-12-01", category: "Nonsense", tags: ["ok", 3], ingredients: "bad" },
      ]),
    );
    expect(book).toHaveLength(1);
    expect(book[0]).toMatchObject({ category: "Other", tags: ["ok"], ingredients: [], title: null });
  });
});
