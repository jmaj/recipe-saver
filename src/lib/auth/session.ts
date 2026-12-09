import "server-only";
import { cookies } from "next/headers";
import { LAST_SEEN_COOKIE, lastSeenCookie } from "./activity";

// A new session starts the 30-day clock afresh, and an ended one clears it, so
// an old date can't sign someone out the moment they sign back in.
export async function startActivityClock() {
  (await cookies()).set(LAST_SEEN_COOKIE, String(Date.now()), lastSeenCookie(process.env.NODE_ENV === "production"));
}

export async function clearActivityClock() {
  (await cookies()).delete(LAST_SEEN_COOKIE);
}
