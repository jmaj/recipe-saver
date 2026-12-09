# Recipe Saver: roadmap

Tickets and sizes come when building starts.

## Milestone 1: save, find and cook from a recipe

1. **Sign in.** I can sign in, and my phone stays signed in, so my book is private and I rarely see the sign-in screen. Only my account can sign in (no sign-up page), and I stay signed in until I've gone 30 days without using it.
   - *Done means:* I sign in on my phone, close the browser, come back days later and my book opens without the sign-in screen. Signed out, or in another browser, I can't see any cards.
2. **Save from a link.** I paste a recipe link, and a card fills itself in from the page: title, photo (linked, not copied), ingredients, steps, a category from a fixed list (Breakfast, Lunch, Dinner, Dessert, Snack, Side, Drink, Other), and tags taken from the site's own keywords and cuisine. I can edit the category and tags before saving. Tags are lowercase, so "Pasta" and "pasta" are one tag, and my existing tags come up as I type.
   - *Done means:* I paste a recipe link and a card shows the title, the site's photo, ingredients, steps, a category from the list and tags. I change the category and a tag, save, and the card shows my changes.
3. **Pages that can't be read.** If the page can't be read, or can only partly be read, I get an incomplete card with the link, the title (if found) and a note field. I can also choose not to save it.
   - *Done means:* I paste a link that can't be read and get a card with the link, the title (if found), a note field and an "incomplete" label. I can save it or tap "don't save", and then nothing is kept.
4. **My recipe book.** I see my saved cards, search them by title or tag, and filter them by category. Incomplete cards are marked.
   - *Done means:* I see all my saved cards. Typing a title word or a tag narrows the list, picking a category shows only that category, and incomplete cards have a visible label.
5. **Edit or delete a card.** I can change any field on a card or delete it.
   - *Done means:* I change any field (title, ingredients, steps, category, tags, note, link), save, reopen it and see the change. I delete a card, confirm, and it's gone from the book.
6. **Cooking view.** From a card, I open a view with big text and ingredients I can tick off, and the screen stays on while the view is open. Ticks last until I leave the recipe. I judge "big" by reading it at arm's length in my kitchen.
   - *Done means:* From a card I tap "Cook" and the text is big enough to read at arm's length. I can tick ingredients off, and the screen stays on with no touches past my normal lock time.
7. **Share from Android.** On my Android phone I can share a link from the browser's Share menu straight to Recipe Saver. It's checked early. If it doesn't work, pasting stays the way in, and this moves to later.
   - *Done means:* In Chrome on my phone I tap Share, pick Recipe Saver, and the save screen opens with the link already filled in. If that can't work, I'm told so, and the story is marked as moved to later.
8. **Real-link test.** The import is tried on 20 to 30 recipe links I supply. I get a short list showing which worked fully, which partly and which failed. "Full" means the title, ingredients and steps were found (the photo doesn't count). The milestone passes if at least 70% are full and none are lost.
   - *Done means:* I give 20 to 30 links and get back a list with one row per link, each marked "full", "partial" or "failed", plus what was missing for the partial ones.

## Milestone 2: open to guests
The app becomes a public showcase. Anyone can use it without an account, and can create one if they want their recipes on more than one device. Decided 2026-12-09; see docs/decisions.md.

9. **Use it as a guest.** I open the site and land straight in an empty book, not a sign-in screen. A short line says my recipes are saved on this device. Saving, search, filters, edit, delete and the cooking view all work.
   - *Done means:* with no account, I save two recipes, reload, and they're still there. Every milestone 1 flow works for a guest. Clearing the browser's data empties the book, and the app says so up front.
10. **Create an account.** "Create an account" in the sidebar and menu asks for an email and a password, with no confirmation email. My guest recipes move into the account.
    - *Done means:* as a guest with 3 recipes, I create an account and see "Moved 3 recipes to your account". I sign in on another browser and see the same 3. Signing out leaves an empty guest book on that device. The 30-day sign-out still applies to accounts.
11. **Delete my account.** In the menu, "Delete my account" asks first, then removes the account and every recipe in it.
    - *Done means:* after deleting, I land in an empty guest book, signing in with that email fails, and the recipes are gone from the database.
12. **Fair use on reading pages.** Each visitor can read up to 30 pages an hour. Past that, the app says to try again later, and can still save the link as an incomplete card.
    - *Done means:* the 31st read in an hour gets the message, not an error, and the link can still be saved. Nothing is lost.
13. **What we store.** A short page, linked from "Create an account" and the menu, saying what's kept and where. The founder approves the wording before it ships.
    - *Done means:* the page is reachable from sign-up and the menu, and its wording matches what the app really does.

**Founder steps, before story 10 can be tested** (agents can't do these):
- In the `recipe-saver-live` Supabase project: run the SQL files in supabase/migrations/ in order, turn on sign-ups, and turn off "Confirm email".
- In Vercel: give the `staging` branch the live project's address and publishable key, so the showcase uses `recipe-saver-live`. Pull request previews keep the test keys (not confirmed: that the free plan allows settings per branch).
- Add one new secret in Vercel for the reading limit (its name comes with the build).

## Later
- **AI-suggested tags and category** (backlogged 2026-12-09). AI reads the page and suggests tags and a category, reusing the tags I already have. Waits until there's an AI provider that stays free, and I approve sending page text to it.
- **Want-to-cook list with a weekly phone reminder.** It targets forgetting directly, but it's more than milestone 1 needs.


## Killed
- None.
