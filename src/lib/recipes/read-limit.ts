import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

// Story 12: each visitor can read up to 30 recipe pages an hour (the number
// lives in the database function, supabase/migrations/0002_page_read_limit.sql).
// Visitors are told apart by a salted hash of their IP address; the address
// itself is never stored. The salt is a secret only the server knows, so the
// hash can't be turned back into an address.

export type ReadAllowance = "allowed" | "limited" | "unavailable";

export function visitorId(ip: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

// Vercel sets x-forwarded-for itself, so visitors can't fake it. The first
// address in the list is the visitor's.
export function clientIp(requestHeaders: Headers): string {
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || requestHeaders.get("x-real-ip")?.trim() || "unknown";
}

export async function checkReadAllowance(): Promise<ReadAllowance> {
  const salt = process.env.READ_LIMIT_SALT;
  if (!salt) {
    // On your own computer the limit is off. On the real site a missing secret
    // stops reading, so it's noticed rather than silently left unlimited.
    if (process.env.NODE_ENV !== "production") return "allowed";
    console.error("READ_LIMIT_SALT isn't set, so reading recipe pages is switched off.");
    return "unavailable";
  }

  const visitor = visitorId(clientIp(await headers()), salt);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("allow_page_read", { visitor_id: visitor });
  if (error) {
    // A database hiccup shouldn't stop everyone saving recipes, so let the
    // read through and leave a trace in the logs.
    console.error(`Couldn't check the page-read limit: ${error.message}`);
    return "allowed";
  }
  return data === true ? "allowed" : "limited";
}
