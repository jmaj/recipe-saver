import { describe, expect, it } from "vitest";
import { safeNext } from "./next-path";

describe("safeNext", () => {
  it("keeps our own pages", () => {
    expect(safeNext("/recipes/abc?x=1")).toBe("/recipes/abc?x=1");
    expect(safeNext("/account")).toBe("/account");
  });

  it("refuses anything that leads to another site", () => {
    for (const next of ["//evil.com", "/\\evil.com", "/\t/evil.com", "https://evil.com", "evil.com", null]) {
      expect(safeNext(next), String(next)).toBe("/");
    }
  });
});
