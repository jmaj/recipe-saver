import { describe, expect, it } from "vitest";
import { clean, parseRecipePage, pickCategory } from "./parse";
import { makeTags } from "./tags";

// Made-up pages. No text here comes from a real recipe site.
const page = (jsonLd: string, head = "") =>
  `<html><head>${head}<script type="application/ld+json">${jsonLd}</script></head><body></body></html>`;

const URL_ = "https://example.test/recipes/lentil-stew/";

describe("parseRecipePage", () => {
  it("reads a Recipe inside @graph, with HowToStep steps and an image object", () => {
    const html = page(
      JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebPage", name: "Page" },
          {
            "@type": ["Recipe"],
            name: "Lentil &amp; Tomato Stew",
            image: { "@type": "ImageObject", url: "/img/stew.jpg" },
            recipeIngredient: ["1 cup lentils", "2 tomatoes", "  "],
            recipeInstructions: [
              { "@type": "HowToStep", text: "Rinse the <b>lentils</b>." },
              { "@type": "HowToStep", text: "Simmer for 20 minutes." },
            ],
            recipeCategory: "Main Course",
            recipeCuisine: "Turkish",
            keywords: "Lentils, Weeknight, lentils",
          },
        ],
      }),
    );
    const draft = parseRecipePage(html, URL_);
    expect(draft.title).toBe("Lentil & Tomato Stew");
    expect(draft.photoUrl).toBe("https://example.test/img/stew.jpg");
    expect(draft.ingredients).toEqual([{ section: null, items: ["1 cup lentils", "2 tomatoes"] }]);
    expect(draft.steps).toEqual([
      { section: null, items: ["Rinse the lentils.", "Simmer for 20 minutes."] },
    ]);
    expect(draft.category).toBe("Dinner");
    expect(draft.tags).toEqual(["lentils", "weeknight", "turkish"]);
    expect(draft.incomplete).toBe(false);
  });

  it("keeps step headings from HowToSection groups", () => {
    const html = page(
      JSON.stringify({
        "@type": "Recipe",
        name: "Two-part bake",
        recipeIngredient: ["flour"],
        recipeInstructions: [
          {
            "@type": "HowToSection",
            name: "For the base",
            itemListElement: [{ "@type": "HowToStep", text: "Mix." }],
          },
          {
            "@type": "HowToSection",
            name: "For the topping",
            itemListElement: [{ "@type": "HowToStep", text: "Spread." }],
          },
        ],
      }),
    );
    expect(parseRecipePage(html, URL_).steps).toEqual([
      { section: "For the base", items: ["Mix."] },
      { section: "For the topping", items: ["Spread."] },
    ]);
  });

  it("recovers JSON with raw line breaks inside strings", () => {
    const broken = `{"@type":"Recipe","name":"Soup","recipeIngredient":["water"],"recipeInstructions":"Heat it.\nServe it."}`;
    const draft = parseRecipePage(page(broken), URL_);
    expect(draft.title).toBe("Soup");
    expect(draft.steps[0].items.length).toBeGreaterThan(0);
    expect(draft.incomplete).toBe(false);
  });

  it("falls back to the page title and photo when there is no recipe data", () => {
    const html = `<html><head><title>Caesar salad | A blog</title>
      <meta property="og:image" content="https://cdn.example.test/salad.jpg"></head></html>`;
    const draft = parseRecipePage(html, URL_);
    expect(draft.title).toBe("Caesar salad | A blog");
    expect(draft.photoUrl).toBe("https://cdn.example.test/salad.jpg");
    expect(draft.incomplete).toBe(true);
    expect(draft.missing).toEqual(["ingredients", "steps"]);
  });

  it("treats a page with nothing readable as incomplete", () => {
    const draft = parseRecipePage("<html></html>", URL_);
    expect(draft.title).toBeNull();
    expect(draft.missing).toEqual(["title", "ingredients", "steps"]);
  });

  it("ignores photo links that aren't web addresses", () => {
    const html = page(JSON.stringify({ "@type": "Recipe", name: "X", image: "javascript:alert(1)" }));
    expect(parseRecipePage(html, URL_).photoUrl).toBeNull();
  });
});

describe("pickCategory", () => {
  it("prefers the site's category, then keywords, then the title", () => {
    expect(pickCategory(["Dessert"], ["dinner"], "Pasta")).toBe("Dessert");
    expect(pickCategory([], ["brunch"], "Pasta")).toBe("Breakfast");
    expect(pickCategory([], [], "Grilled cheese sandwich")).toBe("Lunch");
    expect(pickCategory(["Sauces & Dressings"], [], "Caesar dressing")).toBe("Other");
  });
});

describe("makeTags", () => {
  it("lowercases, removes duplicates and the category name, and caps at 8", () => {
    expect(makeTags(["Pasta", "pasta", "Dinner", "x".repeat(31)], "Dinner")).toEqual(["pasta"]);
    expect(makeTags("abcdefghij".split(""), "Other")).toHaveLength(8);
    expect(makeTags(["Best Recipe", "Avocado Toast Recipe", "Lunch", "Mains", "chocolate recipes"], "Breakfast")).toEqual([
      "avocado toast",
      "chocolate",
    ]);
  });
});

describe("clean", () => {
  it("tidies doubled and comma-led notes", () => {
    expect(clean("2 garlic cloves (, minced)")).toBe("2 garlic cloves (minced)");
    expect(clean("1 can tomato ((or passata))")).toBe("1 can tomato (or passata)");
  });
});
