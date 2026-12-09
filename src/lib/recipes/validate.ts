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

// The edit form shows each list as plain text. Ingredients: one per line.
// Steps: separated by a blank line, so a long step that wraps never blurs into
// the next. A line starting with "#" begins a heading, like "# For the sauce".
export function sectionsToText(sections: Section[], spaced = false): string {
  const gap = spaced ? "\n\n" : "\n";
  return sections
    .map((s) => [s.section ? `# ${s.section}` : null, ...s.items].filter(Boolean).join(gap))
    .join("\n\n");
}

/**
 * Reads the edit box back into sections. With `spaced`, items are separated by
 * blank lines and lines within one item are joined, unless the text has no
 * blank lines between items at all, in which case each line is an item (so
 * typing one step per line still works).
 */
export function textToSections(text: unknown, spaced = false): Section[] {
  if (typeof text !== "string") return [];
  const lines = text.replace(/\r/g, "").split("\n").slice(0, 2000).map((l) => l.trim());
  const byParagraph = spaced && hasBlankLineBetweenItems(lines);
  const sections: Section[] = [];
  let current: Section = { section: null, items: [] };
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length > 0) current.items.push(cleanItem(paragraph.join(" ")));
    paragraph = [];
  };

  for (const line of lines) {
    if (line.startsWith("#")) {
      flush();
      if (current.items.length > 0 || current.section) sections.push(current);
      current = { section: line.replace(/^#+\s*/, "").slice(0, 120) || null, items: [] };
    } else if (!line) {
      flush();
    } else if (byParagraph) {
      paragraph.push(line);
    } else {
      current.items.push(cleanItem(line));
    }
  }
  flush();
  if (current.items.length > 0) sections.push(current);
  return readSections(sections.filter((s) => s.items.length > 0));
}

function hasBlankLineBetweenItems(lines: string[]): boolean {
  let seenItem = false;
  let blankAfterItem = false;
  for (const line of lines) {
    if (line.startsWith("#")) {
      seenItem = false;
      blankAfterItem = false;
    } else if (!line) {
      if (seenItem) blankAfterItem = true;
    } else {
      if (blankAfterItem) return true;
      seenItem = true;
    }
  }
  return false;
}

function cleanItem(item: string): string {
  return item.replace(/^([-*•]|\d+[.)])\s+/, "").slice(0, 1000);
}
