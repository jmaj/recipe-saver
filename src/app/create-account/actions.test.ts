import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const signUp = vi.fn();
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { signUp } }) }));
vi.mock("@/lib/auth", () => ({ getCurrentUser: async () => ({ id: "u1", email: null }) }));
vi.mock("@/lib/recipes/data", () => ({ insertMovedRecipes: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ startActivityClock: vi.fn() }));

const { createAccount } = await import("./actions");
const empty = { error: null, email: "", created: false };

function form(email: string, password: string) {
  const data = new FormData();
  data.set("email", email);
  data.set("password", password);
  return data;
}

describe("createAccount", () => {
  beforeEach(() => {
    signUp.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("checks the email and password before asking Supabase", async () => {
    expect((await createAccount(empty, form("not-an-email", "longenough"))).error).toMatch(/email address/);
    expect((await createAccount(empty, form("a@example.test", "short"))).error).toMatch(/at least 8/);
    expect((await createAccount(empty, form("a@example.test", "x".repeat(73)))).error).toMatch(/too long/);
    expect(signUp).not.toHaveBeenCalled();
  });

  it("creates the account and keeps the email", async () => {
    signUp.mockResolvedValue({ data: { session: { access_token: "t" } }, error: null });
    const result = await createAccount(empty, form(" a@example.test ", "longenough"));
    expect(result).toEqual({ error: null, email: "a@example.test", created: true });
  });

  it("says plainly when the email is taken", async () => {
    signUp.mockResolvedValue({ data: {}, error: { code: "user_already_exists", message: "User already registered" } });
    expect((await createAccount(empty, form("a@example.test", "longenough"))).error).toMatch(/already an account/);
  });

  it("says when Supabase won't accept the address", async () => {
    signUp.mockResolvedValue({ data: {}, error: { code: "email_address_invalid", message: "" } });
    expect((await createAccount(empty, form("a@example.test", "longenough"))).error).toMatch(/can't be used/);
  });

  it("explains when sign-ups are off", async () => {
    signUp.mockResolvedValue({ data: {}, error: { code: "signup_disabled", message: "" } });
    expect((await createAccount(empty, form("a@example.test", "longenough"))).error).toMatch(/switched off/);
  });

  it("doesn't claim success when Supabase still wants an email confirmation", async () => {
    signUp.mockResolvedValue({ data: { user: { id: "u1" }, session: null }, error: null });
    const result = await createAccount(empty, form("a@example.test", "longenough"));
    expect(result.created).toBe(false);
    expect(result.error).toMatch(/isn't working/);
  });
});
