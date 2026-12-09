"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type SignInState = { error: string | null; email: string };

export async function signIn(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const next = safeNext(formData.get("next"));
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { error: "Enter your email and password.", email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // Same message for every failure, so it doesn't reveal which accounts exist.
    return { error: "That email and password don't match.", email };
  }
  redirect(next);
}

// Only our own pages: a path starting with one "/", never "//" or a full
// address, so a link can't send you to another site after signing in.
function safeNext(value: FormDataEntryValue | null): string {
  return typeof value === "string" && /^\/(?![\\/])/.test(value) ? value : "/";
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  // Back to this device's guest book.
  redirect("/");
}
