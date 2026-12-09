import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { extractUrl, isPrivateAddress } = await import("./fetch-page");

describe("extractUrl", () => {
  it("finds the link in shared text", () => {
    expect(extractUrl("Great soup https://example.test/soup/ via the app")).toBe("https://example.test/soup/");
  });
  it("rejects text with no web address", () => {
    expect(extractUrl("ftp://example.test/x")).toBeNull();
    expect(extractUrl("just words")).toBeNull();
  });
});

describe("isPrivateAddress", () => {
  it("blocks internal addresses and allows public ones", () => {
    for (const a of ["127.0.0.1", "10.1.2.3", "192.168.0.5", "172.20.0.1", "169.254.169.254", "::1", "fd00::1", "::ffff:10.0.0.1"]) {
      expect(isPrivateAddress(a)).toBe(true);
    }
    for (const a of ["93.184.215.14", "2606:4700::1111"]) {
      expect(isPrivateAddress(a)).toBe(false);
    }
  });
});
