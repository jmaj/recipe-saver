// Real-link feasibility check (milestone 1, story 8).
// Reads the links in docs/test-links.md, fetches each page once, and reports
// which schema.org Recipe fields are present in its JSON-LD. It prints field
// presence and shapes only, never recipe text, so the output is safe to summarise
// in the public repo.
//
// Usage: node scripts/import-check.mjs [path-to-links.md]

import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";

const USER_AGENT = "RecipeSaver/0.1 (personal recipe import test)";
const TIMEOUT_MS = 15_000;
// A short pause so several links on one site aren't fetched back to back.
const PAUSE_MS = 2_000;
const FIELDS = [
  "name",
  "recipeIngredient",
  "recipeInstructions",
  "image",
  "recipeCategory",
  "recipeCuisine",
  "keywords",
];
const REQUIRED_FOR_FULL = ["name", "recipeIngredient", "recipeInstructions"];

async function readLinks(path) {
  const text = await readFile(path, "utf8");
  return [...text.matchAll(/^\s*\d+\.\s+(https?:\/\/\S+)/gm)].map((m) => m[1]);
}

async function fetchPage(url) {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const html = await response.text();
    return { status: response.status, ok: response.ok, finalUrl: response.url, html };
  } catch (error) {
    const reason = error.name === "TimeoutError" ? "timeout after 15s" : error.cause?.code ?? error.message;
    return { status: null, ok: false, error: reason, html: "" };
  }
}

function extractJsonLdBlocks(html) {
  const pattern = /<script[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
  const blocks = [];
  let parseErrors = 0;
  for (const match of html.matchAll(pattern)) {
    try {
      blocks.push(JSON.parse(match[1].trim()));
    } catch {
      parseErrors += 1;
    }
  }
  return { blocks, parseErrors };
}

function hasRecipeType(node) {
  const type = node?.["@type"];
  const types = Array.isArray(type) ? type : [type];
  return types.some((t) => typeof t === "string" && t.toLowerCase() === "recipe");
}

// Walks arrays, @graph and nested objects, because sites wrap Recipe in all three.
function findRecipes(value, found = []) {
  if (Array.isArray(value)) {
    value.forEach((item) => findRecipes(item, found));
  } else if (value && typeof value === "object") {
    if (hasRecipeType(value)) found.push(value);
    else Object.values(value).forEach((child) => findRecipes(child, found));
  }
  return found;
}

function isPresent(value) {
  if (value == null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.some(isPresent);
  return typeof value === "object" ? Object.keys(value).length > 0 : true;
}

function describeShape(value) {
  if (value == null) return "missing";
  if (typeof value === "string") return value.includes(",") ? "comma string" : "string";
  if (Array.isArray(value)) {
    const kinds = new Set(value.map((v) => (typeof v === "object" ? v?.["@type"] ?? "object" : typeof v)));
    return `array(${value.length}) of ${[...kinds].join("/")}`;
  }
  return typeof value === "object" ? `object ${value["@type"] ?? ""}`.trim() : typeof value;
}

function countSteps(instructions) {
  if (!Array.isArray(instructions)) return null;
  return instructions.reduce(
    (total, item) => total + (item?.["@type"] === "HowToSection" ? (item.itemListElement?.length ?? 0) : 1),
    0,
  );
}

// Category and cuisine labels are site taxonomy, not recipe text; recording them
// shows how they would map onto the app's fixed category list.
function shortLabels(value) {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  return list.map((v) => String(v).trim()).filter(Boolean).slice(0, 6);
}

function summariseRecipe(recipe) {
  const fields = Object.fromEntries(FIELDS.map((f) => [f, isPresent(recipe[f])]));
  return {
    fields,
    shapes: {
      recipeIngredient: describeShape(recipe.recipeIngredient),
      recipeInstructions: describeShape(recipe.recipeInstructions),
      image: describeShape(recipe.image),
      keywords: describeShape(recipe.keywords),
    },
    ingredientCount: Array.isArray(recipe.recipeIngredient) ? recipe.recipeIngredient.length : null,
    stepCount: countSteps(recipe.recipeInstructions),
    category: shortLabels(recipe.recipeCategory),
    cuisine: shortLabels(recipe.recipeCuisine),
    keywordCount: shortLabels(recipe.keywords).length,
  };
}

function classify(fields) {
  if (REQUIRED_FOR_FULL.every((f) => fields[f])) return "full";
  return Object.values(fields).some(Boolean) ? "partial" : "failed";
}

async function checkLink(url) {
  const page = await fetchPage(url);
  const base = { url, status: page.status, finalUrl: page.finalUrl };
  if (!page.ok) {
    return { ...base, result: "failed", error: page.error ?? `HTTP ${page.status}` };
  }
  const { blocks, parseErrors } = extractJsonLdBlocks(page.html);
  const recipes = findRecipes(blocks);
  if (recipes.length === 0) {
    return { ...base, result: "failed", error: "no Recipe JSON-LD", jsonLdBlocks: blocks.length, parseErrors };
  }
  const summary = summariseRecipe(recipes[0]);
  const missing = FIELDS.filter((f) => !summary.fields[f]);
  return { ...base, result: classify(summary.fields), missing, recipeCount: recipes.length, parseErrors, ...summary };
}

async function main() {
  const links = await readLinks(process.argv[2] ?? "docs/test-links.md");
  const results = [];
  for (const [index, url] of links.entries()) {
    if (index > 0) await sleep(PAUSE_MS);
    const result = await checkLink(url);
    results.push({ number: index + 1, ...result });
    console.error(`${index + 1}. ${result.result} ${url} ${result.error ?? ""}`);
  }
  const totals = { full: 0, partial: 0, failed: 0 };
  results.forEach((r) => (totals[r.result] += 1));
  console.log(JSON.stringify({ totals, results }, null, 2));
}

main();
