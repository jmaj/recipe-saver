"use server";

import { redirect } from "next/navigation";
import { safeNext } from "@/lib/auth/next-path";
import { clearActivityClock, startActivityClock } from "@/lib/auth/session";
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
  await startActivityClock();
  redirect(next);
}

export async function signOut() {
  const supabase = await createClient();
  // This device only; other devices stay signed in.
  await supabase.auth.signOut({ scope: "local" });
  await clearActivityClock();
  // Back to this device's guest book.
  redirect("/");
}
