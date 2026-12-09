# Recipe Saver: design

The first draft screens were removed after the refresh; the built app is the reference now. Screens are reviewed from captures of the real app at phone and desktop width.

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

## Visual direction (refresh, 2026-12-09)

Replaces the first direction (cream, paprika and serif titles). The flows above don't change; the look and the desktop layout do.

**The feel.** Bright and exact, like a well-made tool: white surfaces, food photos doing the colour work, thin lines instead of shadows, and one dark button per screen so the next step is obvious. We borrow qualities from products the founder likes (warm photo-led browsing, precise type and spacing, a real desktop app shell), not their layouts or branding.

**Tokens**

| Token | Light | Dark | Used for |
|---|---|---|---|
| canvas | #FFFFFF | #0B1120 | page background |
| subtle | #F8FAFC | #111827 | sidebar, wells, ingredient card |
| ink | #0F172A | #F1F5F9 | text, the main button (hover #1E293B) |
| text-2 | #475569 | #CBD5E1 | secondary text |
| muted | #64748B | #94A3B8 | hints, counts (4.8:1 on white) |
| faint | #94A3B8 | #64748B | decorative only (dots, dividers), never text |
| line | #E2E8F0 | #1F2937 | 1px borders and dividers |
| accent | #2563EB | #60A5FA | selected, links, focus, current step |
| accent-soft | #EFF6FF | #172554 | current step background |
| good | #059669 | #34D399 | saved, ticked, "screen stays on" |
| warn / warn-soft | #B45309 / #FFFBEB | #FBBF24 / #271A05 | incomplete only |
| danger | #E11D48 | #FB7185 | delete only |

- **Type.** Plus Jakarta Sans for everything (self-hosted at build, no requests to Google). Headings 24 to 32px, semibold, -0.02em; body 15 to 16px, line height 1.6; numbers in tabular figures so quantities and step numbers line up. Cooking text S/M/L = 18/22/27px.
- **Spacing.** 8px grid (4px for tight pairs). Page margin 16px on phones, 32px on desktop.
- **Shape.** Cards 12px corners with a 1px line and a soft lift on hover; inputs and buttons 8px; chips fully round. Touch targets at least 44px.
- **Focus.** 2px rings in ink (inputs) or accent (chips, links), always visible on keyboard use.
- **Ticked ingredients** use muted grey with a strike-through (4.8:1), so they recede but stay readable at the stove.

**Layout**

- **Phone (390 to 430px).** One column. The book is a feed of photo cards (4:3 photo, title, category, two tags and "+N"). The main action is a floating round button bottom right.
- **Desktop (1024px and up).** An app shell: a 240px sidebar (brand, "Save a recipe", categories with counts, sign out) and a wide main area. The book is a 3 or 4 column photo grid with search on top ("/" or ⌘K focuses it). Saving opens as a 640px dialog over the book. The card is two columns (photo and ingredients on the left, steps on the right). The cooking view is full screen.

## Decisions (founder, 2026-12-08)

1. **After saving:** land in the book with the new card on top and a short "Saved to Dinner" line.
2. **Book layout:** a list, with the photo kept as a thumbnail on each row. *Replaced 2026-12-09: the refresh moves to photo cards (feed on phones, grid on desktop).*
3. **Check screen:** ingredients and steps folded away behind a count, which opens to show them.
