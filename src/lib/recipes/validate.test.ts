import { describe, expect, it } from "vitest";
import { readSections, readTags, readWebUrl, sectionsToText, textToSections } from "./validate";

describe("edit text round trip", () => {
  it("turns headings and lines into sections and back", () => {
    const text = "# For the base\n1. flour\n- butter\n\n# For the top\nsugar";
    const sections = textToSections(text);
    expect(sections).toEqual([
      { section: "For the base", items: ["flour", "butter"] },
      { section: "For the top", items: ["sugar"] },
    ]);
    expect(textToSections(sectionsToText(sections))).toEqual(sections);
  });
  it("keeps lines without a heading", () => {
    expect(textToSections("eggs\nmilk")).toEqual([{ section: null, items: ["eggs", "milk"] }]);
    expect(textToSections("   ")).toEqual([]);
  });
});

describe("steps separated by blank lines", () => {
  it("joins wrapped lines within a step and splits on blank lines", () => {
    const text = "# Base\n\nMix the flour\nand butter.\n\nPress into a tin.\n\n# Top\n\nBake.";
    expect(textToSections(text, true)).toEqual([
      { section: "Base", items: ["Mix the flour and butter.", "Press into a tin."] },
      { section: "Top", items: ["Bake."] },
    ]);
  });
  it("round trips, and still accepts one step per line", () => {
    const sections = [{ section: null, items: ["First step.", "Second step."] }];
    expect(sectionsToText(sections, true)).toBe("First step.\n\nSecond step.");
    expect(textToSections(sectionsToText(sections, true), true)).toEqual(sections);
    expect(textToSections("First step.\nSecond step.", true)).toEqual(sections);
  });
});

describe("form checks", () => {
  it("rejects bad shapes and non-web links", () => {
    expect(readSections("not json")).toEqual([]);
    expect(readSections([{ section: 5, items: ["a", 3, ""] }])).toEqual([{ section: null, items: ["a"] }]);
    expect(readWebUrl("javascript:alert(1)")).toBeNull();
    expect(readWebUrl("https://example.test/a")).toBe("https://example.test/a");
    expect(readTags('["Pasta","pasta",7]', "Dinner")).toEqual(["pasta"]);
  });
});
