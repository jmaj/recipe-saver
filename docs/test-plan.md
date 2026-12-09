# Test plan: milestone 1

How QA checks each story against its "Done means" (docs/roadmap.md). Run at phone width (412x915) and desktop width (1280x800), light and dark, on the test database. Every recipe added during a run is deleted before the run ends.

## Before you start
- `npm run check` passes.
- Note which recipes are already in the book, so you can confirm only those remain at the end.

## 1. Sign in
- Signed out (no cookies), `/`, `/recipes/<id>`, `/save?url=...` and `/recipes/<id>/cook` redirect (307) to `/sign-in`, with `next=` kept for deep links.
- Signed in, `/sign-in` sends you to the book.
- Wrong password shows "That email and password don't match." and keeps the email.
- No sign-up link on the sign-in page; sign-ups are off in Supabase (check the dashboard).
- On a phone: sign in, close the browser, reopen days later, book opens without sign-in.
- 30 days without use signs you out (needs a Supabase setting; check it exists on the free plan).

## 2. Save from a link
- Paste a full link (e.g. test-links #1). Card shows title, photo, ingredients and steps (behind the count), a category chip pre-selected and tags.
- Change category (button label follows: "Save to X"), remove a tag, add a mixed-case tag (it becomes lowercase), save.
- Land in the book with "Saved to X" and the new card on top, showing the changes.
- Typing part of an existing tag suggests it with a use count.
- Pasting "Title https://..." reads the link; text with no link in it is refused.

## 3. Pages that can't be read
- A page with no recipe data (test-links #14) and a 404 link: notice says why, card has title (if found), the link, a note field and category.
- "Don't save" returns to the book and nothing is added.
- "Save incomplete card" adds a card with the Incomplete label in the book; the card page says what's missing.

## 4. My recipe book
- All cards shown, newest first. Title word and tag each narrow the list. Category chip / sidebar link filters. Incomplete cards labelled.
- Empty states: search with no match (with and without a category), an empty category (`/?category=Dessert`), an unknown category value.

## 5. Edit or delete
- Change title, category, tags, ingredients, steps, note and link; save; reopen and see each change.
- Delete > "Yes, delete it": card gone from the book; its address now 404s.

## 6. Cooking view
- "Start cooking" opens it. Text S/M/L = 18/22/27px. Ticking updates "n of N ticked"; "Clear ticks" resets; tapping a step marks it.
- Leave and come back: ticks cleared.
- On a phone: readable at arm's length; screen stays on past the lock time ("Screen stays on" indicator).

## 7. Share from Android
- `/manifest.webmanifest` has `share_target` (GET, `/save`, params title/text/url) and icons that load.
- `/save?url=...` and `/save?text=Title%20https://...` start reading straight away.
- On a phone: install to home screen, share from Chrome, Recipe Saver is listed and the save screen opens with the link.

## 8. Real-link test
- Run the app's own importer on all links in docs/test-links.md; record full / partial / failed per link and what was missing; check at least 70% full and that every failed link can still be saved as an incomplete card.

## Across the app
- Not-found and garbage recipe ids give a 404 with a way back.
- Keyboard: Tab shows a visible focus ring everywhere; "/" and Cmd/Ctrl+K focus search.
- Touch targets at least 44px on phone.
- Text colours from docs/design.md meet 4.5:1 (body) in light and dark.

## Not checkable without a real phone
Install to home screen, the Android Share menu, the wake lock keeping the screen on, staying signed in over days, and readability at arm's length.
