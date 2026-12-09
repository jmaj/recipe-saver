# Real-link test: results (milestone 1, story 8)

Early feasibility check, run before the importer (story 2) is built. Script: `scripts/import-check.mjs`. It sends one GET per link with the User-Agent `RecipeSaver/0.1 (personal recipe import test)`, a 15-second timeout and a 2-second pause between links, and looks for schema.org `Recipe` data in the page's JSON-LD. Only which fields were present is recorded here, never recipe text.

- Run: 2026-12-08, one pass over the 20 links in docs/test-links.md.
- "Full" means name, ingredients and steps were found (the photo doesn't count). "Partial" means some were found. "Failed" means none were found, or the request failed.
- Fields checked: name, recipeIngredient, recipeInstructions, image, recipeCategory, recipeCuisine, keywords.

## Results

| # | Site | Result | Missing or error |
|---|---|---|---|
| 1 | sallysbakingaddiction.com | full | none |
| 2 | sallysbakingaddiction.com | full | none |
| 3 | sallysbakingaddiction.com | full | none |
| 4 | budgetbytes.com | full | none |
| 5 | spendwithpennies.com | full | none |
| 6 | spendwithpennies.com | full | none |
| 7 | spendwithpennies.com (comment page URL) | full | none |
| 8 | inspiredtaste.net | failed | HTTP 200, but the recipe JSON-LD is not valid JSON (raw line breaks inside a text field), so it could not be read |
| 9 | inspiredtaste.net | failed | Same as #8 |
| 10 | swankyrecipes.com | full | category, cuisine, keywords |
| 11 | recipetineats.com | full | none |
| 12 | recipetineats.com | full | none |
| 13 | onceuponachef.com | full | none |
| 14 | simonmajumdar.com | failed | HTTP 200, no JSON-LD on the page at all (Wix site) |
| 15 | triedtestedandtrue.com | full | keywords |
| 16 | sallysbakingaddiction.com | full | none |
| 17 | sallysbakingaddiction.com | full | none |
| 18 | sugarspunrun.com | full | none |
| 19 | sallysbakingaddiction.com | full | none |
| 20 | sallysbakingaddiction.com | full | none |

No site blocked the request: all 20 returned HTTP 200. Every page that had recipe data had a photo.

## Totals

- Full: 17 of 20 (85%)
- Partial: 0
- Failed: 3 (#8, #9, #14)

## Against the pass bar

- **At least 70% full: met** (85%).
- **None lost: passed (rerun 2026-12-09, below).** Every link either reads fully or becomes an incomplete card that keeps the link, title and photo.

## Observations for story 2

1. **Tolerate slightly broken JSON-LD.** Both Inspired Taste pages hold a complete Recipe (all seven fields) inside JSON that a strict parser rejects because of raw line breaks inside a text string. In a one-off diagnostic fetch of #8, replacing raw line breaks with spaces before parsing recovered the full recipe; #9 is assumed to be the same (same site, same error). With that fallback this set would be 19 of 20 full (95%).
2. **Some sites have no structured data at all.** Simon Majumdar's Wix page has no JSON-LD or microdata, only Open Graph tags (title and photo). Those tags are enough for story 3's incomplete card: link, title and photo, with a note.
3. **Categories don't map cleanly onto the fixed list.** Seen values include Breakfast, Lunch, Snack, Dinner, Dessert, but also Main Course, Mains, Pie, Sauces & Dressings (HTML-escaped as `&amp;`), a site section name ("Instant Pot Chicken Recipes") and a lowercase "brownies". Several recipes list more than one. Plan a small mapping table (Main Course / Mains → Dinner, Pie → Dessert, anything unknown → Other), decode HTML entities, and let the user correct it.
4. **Keywords and cuisine need splitting and clean-up.** Keywords come as a single comma-separated string, never an array, and are missing on 2 of 17 sites. Cuisine is sometimes an array ("Italian", "Western") and sometimes a comma string ("American, Italian"). Split on commas, trim, lowercase and de-duplicate. Expect very generic tags such as "american" or "western" that may not be worth keeping.
5. **Steps can be grouped into sections.** Most steps are a flat list of `HowToStep` objects, but RecipeTin Eats uses `HowToSection` groups (a section title with its own steps), sometimes mixed with plain steps. The importer should flatten sections and could keep the section title as a heading. Ingredients were always a plain list of strings, and `image` was always an array of URLs (usually 4 sizes), so the importer needs to pick one.

## Rerun through the app's importer (2026-12-09)

All 20 links were run through the app's own reading code (`fetchRecipePage` and `parseRecipePage`), the same code the Save screen uses, from a home connection with a 1.5-second pause between links. Only counts were recorded.

- **19 read fully:** title, photo, ingredients, steps and a category on every one. Ingredient counts ran from 3 to 19 and step counts from 2 to 17.
- **1 incomplete card (#14, simonmajumdar.com):** the page has no recipe data. The title, photo and link were kept, so it's saved as an incomplete card.
- **0 lost.** Two links that failed the first script run (#8 and #9, inspiredtaste.net) now read fully, because the importer copes with broken page data.
- Not checked: running from Vercel's servers rather than a home connection. Some sites treat cloud servers differently, so the Planner will try a few links on the preview.

## Not checked

- Recipe data in microdata or plain HTML (only JSON-LD was read). None of the 20 pages appeared to need it.
- Whether field values are correct and complete, beyond being present (counts only, no text was compared with the page).
- Behaviour from the deployed app's servers (Vercel). Sites may treat a cloud server differently from this home connection, including blocking it.
- The script ran on Node 26.13.1 (the machine's installed version), not Node 24. It uses only built-in `fetch`, which works the same on both, but this is assumed, not tested on 24.
