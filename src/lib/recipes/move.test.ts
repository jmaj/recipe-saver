import { describe, expect, it } from "vitest";
import { cleanMovedRecipes, MOVE_BATCH } from "./move";

const now = new Date("2026-12-09T12:00:00Z");
const good = {
  id: "11111111-1111-4111-8111-111111111111",
  sourceUrl: "https://example.test/soup",
  title: "  Soup  ",
  photoUrl: "javascript:alert(1)",
  ingredients: [{ section: null, items: ["water", "  salt "] }],
  steps: [{ section: null, items: ["Boil"] }],
  category: "Dinner",
  tags: ["Quick", "quick", 5],
  note: "",
  incomplete: false,
  createdAt: "2026-12-01T10:00:00Z",
};

describe("cleanMovedRecipes", () => {
  it("rebuilds each recipe with the save form's rules", () => {
    const [moved] = cleanMovedRecipes([good], now);
    expect(moved.id).toBe(good.id);
    expect(moved.recipe).toMatchObject({
      title: "Soup",
      photoUrl: null, // only web links are kept
      ingredients: [{ section: null, items: ["water", "salt"] }],
      category: "Dinner",
      note: null,
      incomplete: false,
      createdAt: "2026-12-01T10:00:00.000Z",
    });
    expect(moved.recipe.tags).toEqual(["quick"]);
  });

  it("drops recipes without a usable link and rejects non-lists", () => {
    expect(cleanMovedRecipes([{ ...good, sourceUrl: "ftp://x" }], now)).toEqual([]);
    expect(cleanMovedRecipes("nope", now)).toEqual([]);
    expect(cleanMovedRecipes([{ junk: true }], now)).toEqual([]);
  });

  it("works out 'incomplete' itself instead of trusting the browser", () => {
    const [moved] = cleanMovedRecipes([{ ...good, steps: [], incomplete: false }], now);
    expect(moved.recipe.incomplete).toBe(true);
  });

  it("doesn't accept a save date in the future", () => {
    const [moved] = cleanMovedRecipes([{ ...good, createdAt: "2099-01-01T00:00:00Z" }], now);
    expect(moved.recipe.createdAt).toBe(now.toISOString());
  });

  it("takes at most one batch per request", () => {
    const many = Array.from({ length: MOVE_BATCH + 10 }, (_, i) => ({ ...good, id: `id-${i}` }));
    expect(cleanMovedRecipes(many, now)).toHaveLength(MOVE_BATCH);
  });
});
