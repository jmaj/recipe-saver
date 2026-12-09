# Recipe Saver

Paste or share a recipe link and get a clean recipe card: ingredients, steps, a category and tags, with a cooking view that keeps the screen awake. Use it without an account (recipes stay in your browser) or create one to keep them on any device.

This project is a showcase. It was planned, built, reviewed and tested by Claude Code agents working to the rules in [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md), with a person approving each pull request. [docs/decisions.md](docs/decisions.md) records why things are the way they are.

## How it works

- **Reading a recipe:** the server fetches the page (only public addresses; every redirect is checked) and reads the schema.org `Recipe` JSON-LD most recipe sites publish. Anything it can't find is left for you to fill in, never made up. Each visitor can read 30 pages an hour.
- **Guests:** recipes live in `localStorage`. Saving, editing and deleting go through the same validation as accounts.
- **Accounts:** Supabase Auth and Postgres, with row-level security so each person can only reach their own recipes. Creating an account moves the guest recipes in; deleting it removes everything.

Stack: Next.js (App Router, server actions), React, TypeScript, Tailwind CSS, Supabase, Vitest, Vercel.

| Where | What |
| --- | --- |
| `src/app` | Pages and server actions |
| `src/lib/recipes` | Fetching, parsing, validation, storage |
| `supabase/migrations` | Database tables, policies and functions, run in order |
| `docs` | Vision, roadmap, decisions, test results |

## Run it

1. Create a free Supabase project and run each file in `supabase/migrations` in its SQL editor, in order. Under Authentication, turn off "Confirm email".
2. Copy `.env.example` to `.env.local` and fill it in.
3. Then:

```bash
npm install
npm run dev
```

`npm run check` runs lint, type checks, tests and a build.
