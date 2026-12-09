"use server";

import { getCurrentUser } from "@/lib/auth";
import { insertMovedRecipes } from "@/lib/recipes/data";
import { cleanMovedRecipes } from "@/lib/recipes/move";
import { startActivityClock } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export type CreateAccountState = { error: string | null; email: string; created: boolean };

// Passwords are checked by length only; bcrypt, which Supabase uses, reads at most 72 bytes.
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 72;

export async function createAccount(_previous: CreateAccountState, formData: FormData): Promise<CreateAccountState> {
  const email = String(formData.get("email") ?? "").trim().slice(0, 254);
  const password = String(formData.get("password") ?? "");
  const fail = (error: string): CreateAccountState => ({ error, email, created: false });

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter an email address, like name@example.com.");
  if (password.length < MIN_PASSWORD) return fail(`Use a password of at least ${MIN_PASSWORD} characters.`);
  if (new TextEncoder().encode(password).length > MAX_PASSWORD) return fail("That password is too long. Use 72 characters or fewer.");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) {
    switch (error.code) {
      case "user_already_exists":
      case "email_exists":
        return fail("There's already an account with that email. Sign in instead.");
      case "email_address_invalid":
        return fail("That email address can't be used. Check it and try again.");
      case "weak_password":
        return fail("Choose a harder-to-guess password.");
      case "over_request_rate_limit":
      case "over_email_send_rate_limit":
        return fail("Too many new accounts from here just now. Try again in a little while.");
      case "signup_disabled":
        return fail("Creating accounts is switched off right now.");
      default:
        console.error(`Sign-up failed: ${error.code ?? error.message}`);
        return fail("Your account couldn't be created. Try again in a moment.");
    }
  }
  if (!data.session) {
    // "Confirm email" is still on in Supabase, and this site can't send those emails.
    console.error("Sign-up returned no session: turn off Confirm email in Supabase.");
    return fail("Creating accounts isn't working right now. Your recipes are still on this device.");
  }
  await startActivityClock();
  return { error: null, email, created: true };
}

// Moves one batch of a guest's recipes into the signed-in account. Returns the
// ids that made it, so the browser removes only those.
export async function moveGuestRecipes(batch: unknown): Promise<{ movedIds: string[] }> {
  await getCurrentUser();
  const recipes = cleanMovedRecipes(batch);
  await insertMovedRecipes(recipes);
  return { movedIds: recipes.map((r) => r.guestId) };
}
