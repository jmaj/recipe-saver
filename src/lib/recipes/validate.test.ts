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

describe("form checks", () => {
  it("rejects bad shapes and non-web links", () => {
    expect(readSections("not json")).toEqual([]);
    expect(readSections([{ section: 5, items: ["a", 3, ""] }])).toEqual([{ section: null, items: ["a"] }]);
    expect(readWebUrl("javascript:alert(1)")).toBeNull();
    expect(readWebUrl("https://example.test/a")).toBe("https://example.test/a");
    expect(readTags('["Pasta","pasta",7]', "Dinner")).toEqual(["pasta"]);
  });
});
