import { makeTags } from "./parse";
import { isCategory, type Category, type Section } from "./types";

// Checks what the save form sends. The form runs in the browser, so nothing
// in it is trusted: lengths are capped and shapes are rebuilt.
export function readSections(json: unknown): Section[] {
  let value: unknown = json;
  if (typeof json === "string") {
    try {
      value = JSON.parse(json);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 20)
    .map((entry) => {
      const node = (entry ?? {}) as { section?: unknown; items?: unknown };
      const section = typeof node.section === "string" ? node.section.slice(0, 120) : null;
      const items = Array.isArray(node.items)
        ? node.items
            .filter((i): i is string => typeof i === "string")
            .map((i) => i.trim().slice(0, 1000))
            .filter(Boolean)
            .slice(0, 100)
        : [];
      return { section, items };
    })
    .filter((s) => s.items.length > 0);
}

export function readCategory(value: unknown): Category {
  return isCategory(value) ? value : "Other";
}

export function readTags(json: unknown, category: Category): string[] {
  let value: unknown = json;
  if (typeof json === "string") {
    try {
      value = JSON.parse(json);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  return makeTags(value.filter((t): t is string => typeof t === "string"), category);
}

export function readWebUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2000) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function readText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim().slice(0, max);
  return text || null;
}
