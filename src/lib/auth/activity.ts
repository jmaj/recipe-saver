// Stay signed in until 30 days without use.
// Supabase's own inactivity timeout is a paid feature, so the app keeps the
// last time you used it in a cookie and signs you out when it's too old.

export const LAST_SEEN_COOKIE = "rs-last-seen";
export const INACTIVE_LIMIT_MS = 30 * 24 * 60 * 60 * 1000;
// Rewriting the cookie on every request is pointless; once an hour is plenty.
const TOUCH_EVERY_MS = 60 * 60 * 1000;
// Long enough that the cookie outlives the 30-day limit, so an old value can be seen.
export const LAST_SEEN_MAX_AGE_S = 400 * 24 * 60 * 60;

export type Activity = "fresh" | "touch" | "expired";

export function lastSeenCookie(secure: boolean) {
  return { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: LAST_SEEN_MAX_AGE_S } as const;
}

// What to do with a signed-in visit, given the stored value and the time now.
// A missing or unreadable value counts as "just used" rather than signing you
// out, so the first visit after this ships doesn't force a sign-in.
export function checkActivity(stored: string | undefined, now: number): Activity {
  const lastSeen = Number(stored);
  if (!stored || !Number.isFinite(lastSeen) || lastSeen > now) return "touch";
  const idle = now - lastSeen;
  if (idle > INACTIVE_LIMIT_MS) return "expired";
  return idle > TOUCH_EVERY_MS ? "touch" : "fresh";
}
