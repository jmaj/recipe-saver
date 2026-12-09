import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type User = { id: string; email: string | null };

// The one place pages and actions find out who is signed in. getClaims()
// verifies the session token; never trust getSession() on the server.
export async function getCurrentUser(): Promise<User> {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in");
  return user;
}

// The signed-in user, or null for a guest. Pages use this to choose between
// the account's book and the guest's book in this browser.
export async function getSessionUser(): Promise<User | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
}
