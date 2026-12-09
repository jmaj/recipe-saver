# Decisions

Choices and why. The lead engineer keeps this. Newest first.

## 2026-12-08: Cache Components off
Next.js 16 starters turn on Cache Components, which prerenders shared parts of pages and needs extra code around anything that reads the signed-in user. Every page in Recipe Saver belongs to one signed-in user, so there's nothing to share and the extra code would only add risk. It's off in next.config.ts. Easy to turn back on later.

## 2026-12-08: Supabase sign-in with a session check in the proxy
`src/proxy.ts` refreshes the session on every request and sends signed-out visitors to /sign-in. Pages and server actions still check the user themselves through `getCurrentUser()` in src/lib/auth.ts, which verifies the token with `getClaims()`. Row level security in the database is the final guard: each user can only read or change their own recipes.

## 2026-12-08: Database changes as SQL files
Database changes live in supabase/migrations/, numbered, and are never edited after they've run. The founder runs them in the Supabase SQL editor: test project first, live project only after approval.

## 2026-12-09: Reading recipe pages on the server, with address checks
The importer fetches the page from our server, since browsers block reading other sites. The address comes from the user, so each request and redirect is checked: only public http(s) addresses on normal ports, never private or internal ones. One known gap: a site's DNS could change between the check and the fetch. That's acceptable for a one-person app; revisit if others ever get accounts.

## 2026-12-09: Photos are linked, not copied
Cards store the photo's address on the recipe site and show it from there (`<img>`, not Next.js image optimisation, which would copy it through our server). If the site moves the photo, the card shows "No photo".

## 2026-12-09: 30 days without use signs you out, built into the app
Supabase's own inactivity timeout needs the paid Pro plan, so the founder chose a free version built into the app. The proxy keeps the time you last used the app in a cookie (`rs-last-seen`, updated at most once an hour). A visit more than 30 days after the last one ends that device's session (`signOut` with scope `local`, which also cancels it in Supabase) and shows "You were signed out after 30 days away" on the sign-in page. Other devices stay signed in. A missing cookie starts the clock instead of signing you out, so nobody is signed out the day this ships. Known limit: the cookie lives in your browser, so someone holding the unlocked phone could keep it fresh; the rule is about idle sessions, not a stolen phone.

## 2026-12-09: AI tags moved from milestone 2 to the backlog
There is no AI provider that is free and will stay free, and the budget is zero. The importer already takes the category and tags from the page's own data and suggests existing tags while typing, so the gap is small. Revisit if a lasting free option appears; sending page text to any provider still needs the founder's approval.

## 2026-12-09: Open to guests, with optional accounts
The project is a showcase, so the sign-in wall goes. Guests keep recipes in their own browser's storage; an account is optional and moves those recipes to the database.
- **Accounts:** email and password, with email confirmation off. Supabase's free email service only sends to the project's own team, so confirmation emails couldn't reach visitors. Trade-off: a forgotten password can't be reset.
- **Strangers' data lives in `recipe-saver-live`.** `recipe-saver-test` stays for agents, so agents never see visitors' data.
- **Deleting an account** runs a database function that deletes only the signed-in user; their recipes go with it (the table already deletes them with the user). No admin key is needed in the app.
- **Reading pages is capped at 30 an hour per visitor**, since the reader is now open to anyone. Visitors are told apart by a scrambled (hashed, salted) form of their IP address, never the address itself, and those records are deleted after an hour.
- **How it's built:** the pages read recipes through one recipe store with two backends, the browser for guests and the existing server code for accounts, so every screen works the same for both.

## 2026-12-09: How the page-read limit fails
The limit (30 reads an hour per visitor) lives in a database function, `allow_page_read`, so calling it directly can't raise it. Visitors are a salted SHA-256 hash of their IP address, with the salt in the `READ_LIMIT_SALT` secret.
- **Secret missing on the real site:** reading is switched off and the save screen says so, so a forgotten secret is noticed instead of leaving the reader unlimited. On a developer's own computer the limit is simply off.
- **Database can't be asked** (for example, the setup file hasn't been run yet): the read is let through and the error is logged, so a database hiccup doesn't stop everyone saving recipes.
- Past the limit, the link can still be saved as an incomplete card, so nothing is lost.

## 2026-12-09: Creating and deleting accounts
- **Creating:** email and password, at least 8 characters. There's no password reset, because this site can't send email; the form says so. Supabase rejects addresses on reserved test domains (such as example.test), so testing needs a real-looking address.
- **Moving guest recipes:** after the account is made, the browser sends its recipes in batches of 50. The server rebuilds each one with the save form's rules, and each batch is removed from the browser only once it's in the account, so a failure halfway loses nothing and duplicates nothing. Signing in to an existing account doesn't move them automatically: the book offers "Move to my account" while any are left on the device. Each moved recipe keeps its guest id, so a retry after a lost response skips the ones already there.
- **Deleting:** a database function (`delete_my_account`) deletes only the caller's own account, and the recipes go with it. No admin key is needed in the app.

## 2026-12-09: Hardening after a code review
- **Limits in the database too:** anyone signed in can write to their own rows through Supabase's public API, skipping the app. So the database checks lengths, link formats and list sizes, and caps each account at 500 recipes (`0004_hardening.sql`). Rows from before are left alone.
- **Page reads** are counted under a lock, so parallel requests can't slip past 30.
- **Address checks** for reading pages use Node's `BlockList` and allow IPv6 only in the public range, which closes tricks that hide a private IPv4 address inside an IPv6 one.
- **Signing out** signs out this device only, and resets the 30-day clock, so a stale date can't sign someone out right after they sign back in.
