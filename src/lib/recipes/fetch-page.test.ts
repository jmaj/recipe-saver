import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { errorReason, isPrivateAddress } = await import("./fetch-page");
const { extractUrl } = await import("./link");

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

  it("blocks IPv4 hidden inside IPv6, as the URL parser rewrites it", () => {
    for (const link of [
      "http://[::ffff:127.0.0.1]/",
      "http://[::ffff:a9fe:a9fe]/",
      "http://[::7f00:1]/",
      "http://[64:ff9b::7f00:1]/",
      "http://[fec0::1]/",
      "http://[2002:7f00:1::]/",
      "http://[::]/",
    ]) {
      const host = new URL(link).hostname.replace(/^\[|\]$/g, "");
      expect(isPrivateAddress(host), link).toBe(true);
    }
  });

  it("treats anything that isn't an address as private", () => {
    expect(isPrivateAddress("example.com")).toBe(true);
  });
});

describe("errorReason", () => {
  it("names the cause in plain words", () => {
    for (const status of [401, 403, 429]) expect(errorReason(status)).toBe("This site doesn't let apps read its recipes.");
    expect(errorReason(404)).toBe("That page doesn't exist any more.");
    expect(errorReason(503)).toBe("The site is having trouble right now.");
    expect(errorReason(418)).toBe("The site answered with an error (418).");
  });
});
