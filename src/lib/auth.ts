import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type User = { id: string; email: string | null };

// The one place pages and actions find out who is signed in. getClaims()
// verifies the session token; never trust getSession() on the server.
export async function getCurrentUser(): Promise<User> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) {
    redirect("/sign-in");
  }
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
}
