import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const requestHeaders = new Headers();
vi.mock("next/headers", () => ({ headers: async () => requestHeaders }));
const rpc = vi.fn();
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ rpc }) }));

const { checkReadAllowance, clientIp, visitorId } = await import("./read-limit");

describe("visitorId", () => {
  it("is a 64-character hash that never contains the address", () => {
    const id = visitorId("203.0.113.7", "salt-one");
    expect(id).toMatch(/^[0-9a-f]{64}$/);
    expect(id).not.toContain("203.0.113.7");
  });

  it("is the same for the same visitor and different with another salt", () => {
    expect(visitorId("203.0.113.7", "salt-one")).toBe(visitorId("203.0.113.7", "salt-one"));
    expect(visitorId("203.0.113.7", "salt-two")).not.toBe(visitorId("203.0.113.7", "salt-one"));
    expect(visitorId("203.0.113.8", "salt-one")).not.toBe(visitorId("203.0.113.7", "salt-one"));
  });
});

describe("clientIp", () => {
  it("takes the first forwarded address", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
  });
  it("falls back to x-real-ip, then to one shared bucket", () => {
    expect(clientIp(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});

describe("checkReadAllowance", () => {
  beforeEach(() => {
    rpc.mockReset();
    requestHeaders.set("x-forwarded-for", "203.0.113.7");
    vi.stubEnv("READ_LIMIT_SALT", "test-salt");
    vi.stubEnv("NODE_ENV", "production");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("asks the database with the hashed visitor, never the address", async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await checkReadAllowance()).toBe("allowed");
    expect(rpc).toHaveBeenCalledWith("allow_page_read", { visitor_id: visitorId("203.0.113.7", "test-salt") });
    expect(JSON.stringify(rpc.mock.calls)).not.toContain("203.0.113.7");
  });

  it("says limited when the database says no", async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    expect(await checkReadAllowance()).toBe("limited");
  });

  it("lets the read through if the database can't be asked", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "function not found" } });
    expect(await checkReadAllowance()).toBe("allowed");
  });

  it("switches reading off on the real site when the secret is missing", async () => {
    vi.stubEnv("READ_LIMIT_SALT", "");
    expect(await checkReadAllowance()).toBe("unavailable");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("leaves the limit off on your own computer when the secret is missing", async () => {
    vi.stubEnv("READ_LIMIT_SALT", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(await checkReadAllowance()).toBe("allowed");
  });
});
