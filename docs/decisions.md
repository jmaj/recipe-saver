# Decisions

Choices and why. The lead engineer keeps this. Newest first.

## 2026-12-08: Cache Components off
Next.js 16 starters turn on Cache Components, which prerenders shared parts of pages and needs extra code around anything that reads the signed-in user. Every page in Recipe Saver belongs to one signed-in user, so there's nothing to share and the extra code would only add risk. It's off in next.config.ts. Easy to turn back on later.

## 2026-12-08: Supabase sign-in with a session check in the proxy
`src/proxy.ts` refreshes the session on every request and sends signed-out visitors to /sign-in. Pages and server actions still check the user themselves through `getCurrentUser()` in src/lib/auth.ts, which verifies the token with `getClaims()`. Row level security in the database is the final guard: each user can only read or change their own recipes.

## 2026-12-08: Database changes as SQL files
Database changes live in supabase/migrations/, numbered, and are never edited after they've run. The founder runs them in the Supabase SQL editor: test project first, live project only after approval.
