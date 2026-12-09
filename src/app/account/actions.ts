"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { clearActivityClock } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

// Deletes the signed-in account and, with it, every recipe in it. The database
// function only ever deletes the caller's own account (0003_delete_my_account.sql).
export async function deleteAccount(): Promise<{ error: string }> {
  await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) {
    console.error(`Account deletion failed: ${error.message}`);
    return { error: "Your account couldn't be deleted. Nothing was removed. Try again in a moment." };
  }
  // The session ended with the account; this clears its cookies on this device.
  await supabase.auth.signOut({ scope: "local" });
  await clearActivityClock();
  redirect("/?account-deleted=1");
}
