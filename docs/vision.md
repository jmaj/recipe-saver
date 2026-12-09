# Recipe Saver: vision

> **Status (2026-12-09):** this was a test run of an agent setup (`AGENTS.md`, `CLAUDE.md` and the role files in `.claude/agents/`). It isn't going live. The public repository and the `staging` site are the showcase of what that setup built.

## What it is
A private recipe book on the web. Paste or share a recipe link, and Recipe Saver reads the page and turns it into a recipe card. The card has a title, a photo, ingredients, steps, a meal category, tags and a link back to the original. You find recipes later by searching, by category or by tag, and you cook from a view made for the kitchen.

## Who it's for
The founder, on an Android phone, while browsing recipe sites. One person, one book. Phone first; a desktop layout for browsing and planning comes second, and desktop-only extras wait until the phone flow is proven at the stove.

## The problem
"I found a recipe I liked, and then I forgot about it." Bookmarks and open tabs don't solve that. A recipe should take a tap or two to save and be easy to find again.

## What matters most
1. **Saving is quick.** You paste a link, or share it from the phone's Share menu, and the card fills itself in.
2. **Nothing gets lost.** If a page can't be read, you still keep the link and title on an incomplete card with a note, unless you choose not to save it.
3. **Search stays clean.** The category comes from a fixed list, and tags are reused rather than duplicated. You can edit both before saving.
4. **It works at the stove.** The cooking view uses big text, lets you tick off ingredients and keeps the screen on.
5. **It costs nothing.** Public GitHub and free hosting tiers.

## What it isn't
- Not for other people yet: no shared books and no public sign-up.
- Not AI-powered in milestone 1. AI-suggested tags come in milestone 2, if a free provider works out and the founder approves it.
- Not a meal planner and has no reminders (the want-to-cook list is a later idea).
- It doesn't copy photos. It shows the original site's photo by linking to it.
- Not a separate Android app. It's a website you can install to the home screen.

## What's unknown
- ~~Whether Android's Share menu can send links to an installed website.~~ Answered 2026-12-09: yes. The founder installed the preview build on an Android phone and shared a recipe from Chrome to it.
- How many recipe sites can be read. This will be tested on 20 to 30 real links the founder supplies.
- Which free hosting, database and sign-in to use. This is decided at setup.
- Which free AI provider, if any, suits milestone 2, and what happens when a free tier hits its limit.
- Whether an incomplete card with a note is enough when a page can't be read. The founder will judge this in use.
