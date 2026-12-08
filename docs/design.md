# Recipe Saver: design

Draft screens: `public/design/index.html`. Static, for agreeing the look.

## What the other tools taught us

From public pages only; real screens may differ.

- **Tandoor:** link import, a configurable editor, meal plans, shopping, sharing. Powerful, but you set it up before it helps.
- **Vinst:** turns links, documents and photos into a printed book. The flow ends in printing, not cooking.
- **RecipeSage:** browser clipper, free-form labels, and a cook mode with ticks, big text and screen kept awake. That cook mode is the one to beat. Free-form labels drift into duplicates over time.
- **Recipe Keeper:** imports from many sites, sorts by course and category, searches by ingredient. No cook mode or screen-awake mentioned.
- **Clove:** imports from social video and blogs, sorts by dish, meal and diet. Grocery and household features come first.

Every tool piles planning, shopping or sharing on top of saving. None says what happens to a link it can't read.

## Where Recipe Saver does better

1. **A failed read keeps the link.** The incomplete card is a normal card with a label and a note, not an error. Story 3, and "nothing gets lost".
2. **One screen between share and saved.** Share from Chrome, the card fills in, you check category and tags, tap Save. No editor, no extra steps. Stories 2 and 7.
3. **Tags can't sprawl.** Typing a tag shows your existing ones first, with how often each is used, so "weeknight" stays one tag. Category is eight fixed chips with one tap to change.
4. **Opens straight to the book.** No dashboard, planner or shopping list in the way. Search and the category filter sit at the top.
5. **The cooking view is built for arm's length.** 22px text at the smallest setting, 34px tick boxes, a marker for the step you're on, and the screen stays on. Story 6.
6. **Shows its progress while reading.** Each part ticks off as it's found, and you can stop and keep just the link.

## Core flows

**Save**
1. Paste a link and tap "Read the page", or share from Chrome and land here already reading.
2. The card fills in as parts are found: title, photo, ingredients, steps, category and tags. "Stop and save the link only" is always there.
3. Check the title, the category (guess pre-selected) and tags (your own suggested first). Ingredients and steps fold under "9 ingredients, 6 steps".
4. Tap "Save to Dinner" (the button names the category, so you notice a wrong guess). You land in the book with the new card on top.

**Incomplete card**
1. Reading fails or finds only part of the recipe.
2. A short notice says why, and that the link is safe.
3. The card shows the "Incomplete" label, title if found, the link, a note field and category.
4. "Save incomplete card" or "Don't save". In the book it keeps a dashed amber border until filled in. A partial read uses the normal check screen with the label and the missing parts named.

**Find**
1. Typing in search narrows by title and tag as you go.
2. Category chips show counts; tapping one filters, "All" clears it.
3. No results says which category you're in and offers "Search all categories".

**Cook**
1. Open a card, tap "Cook".
2. Ingredients first, then steps, one scroll on a phone; side by side on a wide screen.
3. Tap a line to tick it; a tally shows "2 of 9 ticked" and "Clear ticks" resets.
4. Tap a step to mark your place. Three text sizes at the top. Ticks clear when you leave the recipe.

## Visual direction

- **Type.** Recipe titles in the phone's own serif (Noto Serif on Android), everything else in the system sans. System fonts load instantly; the serif makes it feel like a cookbook. Body 16px, titles 18 to 28px, cooking text 22, 26 or 31px.
- **Colour.** Warm flour-white background, near-black ink, one paprika accent (#A8431C) used only for the main action and step numbers. Amber is kept for "incomplete" and nothing else, so it always means the same thing. Green means ticked. All text pairs meet at least 4.5:1 contrast.
- **Photos.** Linked from the source site. When missing, an outlined "No photo" box.
- **Spacing.** 16px page margin, 8px steps, 14 to 18px corners. Rows, not a photo grid: titles matter more when searching.
- **Touch.** Every tap target at least 44px, main buttons 52 to 56px, the save button pinned within thumb reach on a phone.
- **Light and dark.** Follows the phone's setting. Dark uses warm browns, not blue-grey, and a lighter accent so the button stays readable.

## Decisions for you

1. **After saving, where do you land?** In the book with the new card on top and a short "Saved to Dinner" line, or on the full card. *Recommendation: the book.* Saving happens mid-browsing; you want to get back, not read.
2. **Book layout: list or photo grid?** *Recommendation: list,* as drafted. More recipes per screen and longer titles. A grid hides titles and depends on photos we don't control.
3. **Show ingredients and steps on the check screen, or fold them away?** *Recommendation: folded,* with a count. Category and tags are what you're there to fix; you can still open the rest if the count looks wrong.
