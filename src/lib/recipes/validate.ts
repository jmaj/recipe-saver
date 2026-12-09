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

// The edit form shows each list as plain text: one item per line, and a line
// starting with "#" begins a new heading, like "# For the sauce".
export function sectionsToText(sections: Section[]): string {
  return sections
    .map((s) => [s.section ? `# ${s.section}` : null, ...s.items].filter(Boolean).join("\n"))
    .join("\n\n");
}

export function textToSections(text: unknown): Section[] {
  if (typeof text !== "string") return [];
  const sections: Section[] = [];
  let current: Section = { section: null, items: [] };
  for (const raw of text.split("\n").slice(0, 500)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#")) {
      if (current.items.length > 0 || current.section) sections.push(current);
      current = { section: line.replace(/^#+\s*/, "").slice(0, 120) || null, items: [] };
    } else {
      current.items.push(line.replace(/^([-*•]|\d+[.)])\s+/, "").slice(0, 1000));
    }
  }
  if (current.items.length > 0) sections.push(current);
  return readSections(sections.filter((s) => s.items.length > 0));
}
