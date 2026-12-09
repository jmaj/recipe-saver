import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { INACTIVE_LIMIT_MS, LAST_SEEN_COOKIE } from "@/lib/auth/activity";

// A stand-in for Supabase: signed in or not, and a record of sign-outs.
const auth = { signedIn: true, signOut: vi.fn(async () => ({ error: null })) };
vi.mock("@/lib/supabase/env", () => ({ supabaseEnv: () => ({ url: "https://example.test", key: "test" }) }));
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: {
      getClaims: async () => ({ data: auth.signedIn ? { claims: { sub: "user-1" } } : null }),
      signOut: auth.signOut,
    },
  }),
}));

const { proxy } = await import("./proxy");

function visit(path: string, lastSeen?: number) {
  const request = new NextRequest(new URL(path, "https://recipes.test"));
  if (lastSeen !== undefined) request.cookies.set(LAST_SEEN_COOKIE, String(lastSeen));
  return proxy(request);
}

describe("proxy: 30 days without use", () => {
  beforeEach(() => {
    auth.signedIn = true;
    auth.signOut.mockClear();
  });

  it("signs you out and explains why after more than 30 days away", async () => {
    const response = await visit("/recipes/abc", Date.now() - INACTIVE_LIMIT_MS - 60_000);
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(response.headers.get("location")).toBe("https://recipes.test/sign-in?away=1");
    expect(response.cookies.get(LAST_SEEN_COOKIE)?.value).toBe("");
  });

  it("keeps you signed in and updates the time when you come back within 30 days", async () => {
    const response = await visit("/", Date.now() - 20 * 24 * 60 * 60 * 1000);
    expect(auth.signOut).not.toHaveBeenCalled();
    expect(response.headers.get("location")).toBeNull();
    const stored = Number(response.cookies.get(LAST_SEEN_COOKIE)?.value);
    expect(Date.now() - stored).toBeLessThan(5_000);
  });

  it("starts the clock on the first visit without signing you out", async () => {
    const response = await visit("/");
    expect(auth.signOut).not.toHaveBeenCalled();
    expect(response.cookies.get(LAST_SEEN_COOKIE)?.httpOnly).toBe(true);
  });

  it("doesn't rewrite the time on every request", async () => {
    const response = await visit("/", Date.now() - 60_000);
    expect(response.cookies.get(LAST_SEEN_COOKIE)).toBeUndefined();
  });

  it("lets guests in without sending them to sign in", async () => {
    auth.signedIn = false;
    const response = await visit("/recipes/abc");
    expect(response.headers.get("location")).toBeNull();
    expect(response.cookies.get(LAST_SEEN_COOKIE)).toBeUndefined();
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it("sends a signed-in visitor away from the sign-in page", async () => {
    const response = await visit("/sign-in", Date.now());
    expect(response.headers.get("location")).toBe("https://recipes.test/");
  });
});
