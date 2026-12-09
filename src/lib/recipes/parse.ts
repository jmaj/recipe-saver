import type { Category, RecipeDraft, Section } from "./types";

// Reads a recipe out of a web page's HTML. Most recipe sites include
// schema.org "Recipe" data as JSON-LD for search engines; that's what we read.
// Text from pages is data: it is cleaned to plain text and never run.
export function parseRecipePage(html: string, sourceUrl: string): RecipeDraft {
  const recipe = findRecipe(html);

  const title =
    clean(asText(recipe?.name)) ||
    clean(metaContent(html, "og:title")) ||
    clean(titleTag(html)) ||
    null;
  const photoUrl = absoluteUrl(imageUrl(recipe?.image) ?? metaContent(html, "og:image"), sourceUrl);
  const ingredients = toSections(recipe?.recipeIngredient);
  const steps = instructionSections(recipe?.recipeInstructions);
  const keywords = splitList(recipe?.keywords);
  const cuisines = splitList(recipe?.recipeCuisine);
  const siteCategories = splitList(recipe?.recipeCategory);

  const category = pickCategory(siteCategories, keywords, title ?? "");
  const tags = makeTags([...keywords, ...cuisines, ...siteCategories], category);

  const missing: string[] = [];
  if (!title) missing.push("title");
  if (ingredients.length === 0) missing.push("ingredients");
  if (steps.length === 0) missing.push("steps");

  return {
    sourceUrl,
    title,
    photoUrl,
    ingredients,
    steps,
    category,
    tags,
    incomplete: missing.length > 0,
    missing,
  };
}

type JsonNode = Record<string, unknown>;

function findRecipe(html: string): JsonNode | null {
  const pattern =
    /<script[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
  for (const match of html.matchAll(pattern)) {
    const data = parseLenient(match[1]);
    const recipe = data === undefined ? null : searchForRecipe(data);
    if (recipe) return recipe;
  }
  return null;
}

// Some sites put raw line breaks inside JSON strings, which strict JSON
// rejects. Turning control characters into spaces recovers them.
function parseLenient(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    try {
      return JSON.parse(trimmed.replace(/[\u0000-\u001f]+/g, " "));
    } catch {
      return undefined;
    }
  }
}

function searchForRecipe(value: unknown, depth = 0): JsonNode | null {
  if (depth > 8 || value == null || typeof value !== "object") return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = searchForRecipe(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  const node = value as JsonNode;
  const type = node["@type"];
  const types = Array.isArray(type) ? type : [type];
  if (types.some((t) => typeof t === "string" && t.toLowerCase() === "recipe")) return node;
  for (const child of Object.values(node)) {
    const found = searchForRecipe(child, depth + 1);
    if (found) return found;
  }
  return null;
}

function asText(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (value && typeof value === "object" && "text" in value) return asText((value as JsonNode).text);
  return "";
}

// Plain text only: strip tags, decode common entities, tidy spaces.
export function clean(value: string | null | undefined): string {
  if (!value) return "";
  return decodeEntities(value.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?)])/g, "$1")
    // Some sites wrap notes twice or start them with a comma: "((or x))", "(, minced)".
    .replace(/\(\s*\(([^()]*)\)\s*\)/g, "($1)")
    .replace(/\(\s*[,;]\s*/g, "(")
    .trim();
}

function decodeEntities(text: string): string {
  const named: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    frac12: "½",
    frac14: "¼",
    frac34: "¾",
    deg: "°",
    ndash: "–",
    mdash: "—",
    rsquo: "’",
    lsquo: "‘",
    rdquo: "”",
    ldquo: "“",
  };
  // Decode twice: some sites double-encode ("&amp;amp;").
  let result = text;
  for (let pass = 0; pass < 2; pass++) {
    result = result.replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi, (whole, code: string) => {
      if (code[0] === "#") {
        const point = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return Number.isFinite(point) && point > 0 && point < 0x110000 ? String.fromCodePoint(point) : whole;
      }
      return named[code.toLowerCase()] ?? whole;
    });
  }
  return result;
}

function toSections(value: unknown): Section[] {
  const items = (Array.isArray(value) ? value : [value]).map((v) => clean(asText(v))).filter(Boolean);
  return items.length > 0 ? [{ section: null, items }] : [];
}

// Steps come as one string, a list of strings, a list of HowToStep objects,
// or HowToSection groups with a heading and their own steps.
function instructionSections(value: unknown): Section[] {
  if (typeof value === "string") {
    const items = value
      .split(/<\/(?:p|li)>|<br\s*\/?>|\n/i)
      .map((part) => clean(part))
      .filter(Boolean);
    return items.length > 0 ? [{ section: null, items }] : [];
  }
  if (!Array.isArray(value)) return value && typeof value === "object" ? instructionSections([value]) : [];

  const sections: Section[] = [];
  let loose: string[] = [];
  const flushLoose = () => {
    if (loose.length > 0) sections.push({ section: null, items: loose });
    loose = [];
  };

  for (const entry of value) {
    if (entry && typeof entry === "object" && isType(entry as JsonNode, "HowToSection")) {
      flushLoose();
      const node = entry as JsonNode;
      const items = stepTexts(node.itemListElement);
      if (items.length > 0) sections.push({ section: clean(asText(node.name)) || null, items });
    } else {
      loose.push(...stepTexts([entry]));
    }
  }
  flushLoose();
  return sections;
}

function stepTexts(value: unknown): string[] {
  const list = Array.isArray(value) ? value : [value];
  return list
    .flatMap((entry) => {
      if (typeof entry === "string") return [clean(entry)];
      if (entry && typeof entry === "object") {
        const node = entry as JsonNode;
        if (node.itemListElement) return stepTexts(node.itemListElement);
        return [clean(asText(node.text) || asText(node.name))];
      }
      return [];
    })
    .filter(Boolean);
}

function isType(node: JsonNode, name: string) {
  const type = node["@type"];
  const types = Array.isArray(type) ? type : [type];
  return types.some((t) => typeof t === "string" && t.toLowerCase() === name.toLowerCase());
}

function imageUrl(value: unknown): string | null {
  if (typeof value === "string") return value || null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const url = imageUrl(item);
      if (url) return url;
    }
    return null;
  }
  if (value && typeof value === "object") {
    const node = value as JsonNode;
    return imageUrl(node.url ?? node.contentUrl);
  }
  return null;
}

function absoluteUrl(value: string | null, base: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(decodeEntities(value.trim()), base);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function splitList(value: unknown): string[] {
  const parts = (Array.isArray(value) ? value : [value]).flatMap((v) =>
    typeof v === "string" ? v.split(",") : [],
  );
  return parts.map((p) => clean(p)).filter(Boolean);
}

function metaContent(html: string, property: string): string | null {
  const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]*content=["']([^"']*)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${escaped}["']`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

function titleTag(html: string): string | null {
  return html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? null;
}

// Words that point to one of our eight categories. The site's own category
// is checked first, then its keywords, then the recipe title.
const CATEGORY_WORDS: [Category, RegExp][] = [
  ["Drink", /\b(drinks?|beverages?|cocktails?|smoothies?|mocktails?|lemonade|latte)\b/i],
  ["Dessert", /\b(desserts?|cakes?|cookies?|pies?|brownies?|cheesecakes?|tarts?|puddings?|sweets?|baking|bars)\b/i],
  ["Breakfast", /\b(breakfast|brunch|pancakes?|waffles?|french toast|oatmeal|granola|muffins?)\b/i],
  ["Side", /\b(sides?|side dish(es)?)\b/i],
  ["Snack", /\b(snacks?|appetizers?|starters?|dips?)\b/i],
  ["Lunch", /\b(lunch|sandwich(es)?|wraps?|salads?|soups?|toast)\b/i],
  ["Dinner", /\b(dinner|mains?|main (course|dish)|entr[eé]es?|supper|pasta|casserole)\b/i],
];

export function pickCategory(siteCategories: string[], keywords: string[], title: string): Category {
  for (const source of [siteCategories.join(" "), keywords.join(" "), title]) {
    for (const [category, words] of CATEGORY_WORDS) {
      if (words.test(source)) return category;
    }
  }
  return "Other";
}

// Sites stuff keywords with search words; these say nothing about a recipe.
const NOISE = new Set(["recipe", "recipes", "best", "easy", "homemade", "the best", "simple", "quick and easy"]);
// Category names repeat what the category chip already shows.
const CATEGORY_LIKE = new Set([
  ...["breakfast", "lunch", "dinner", "dessert", "snack", "side", "drink", "other"],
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
    if (!tag || tag.length > 30 || NOISE.has(tag) || CATEGORY_LIKE.has(tag)) continue;
    if (tag === category.toLowerCase()) continue;
    seen.add(tag);
    if (seen.size === 8) break;
  }
  return [...seen];
}
