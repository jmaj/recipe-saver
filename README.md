# Recipe Saver

Save any recipe from the web as a clean card: ingredients, steps, a category and tags, without the life story and the pop-ups. Paste a link, or share a page from your phone, and it's in your book.

**Try it:** https://recipe-saver-git-staging-jmaj-projects.vercel.app

<img src="docs/demo.gif" alt="Saving, finding and cooking from a recipe in Recipe Saver" width="300">

## Why this exists

I'm a product manager. After building two apps hands-on with AI, the interesting question stopped being "can AI write code?" and became "can it work like a product team?"

So I wrote down how I run product: how ideas get scoped, how designs get challenged, what "done" means, when to stop and ask. That became a playbook for a small team of AI agents (a lead, a designer, QA and a challenger whose job is to poke holes) that can run on a server and build apps on their own.

Recipe Saver is the first thing that team shipped. Every feature went through a pull request, every pull request was reviewed by a person, and the reasoning lives in [docs/decisions.md](docs/decisions.md). The code is the output; the process is the product.

## Using it

1. **Save a recipe.** Paste a recipe link. On Android, add the site to your home screen and Recipe Saver shows up in Chrome's Share menu. It reads the page and shows you a card to check. If a site can't be read, you can still save the link and fill it in later.
2. **Find it again.** Browse by category or search by title and tag.
3. **Cook from it.** "Start cooking" gives you adjustable text, tick-off ingredients, and a screen that stays awake.
4. **Keep it or not.** No account needed: recipes stay in your browser. Create an account to keep them on any device; your saved recipes come with you. You can delete the account, and everything in it, at any time.

Fair use: each visitor can read 30 recipe pages an hour. [What we store](https://recipe-saver-git-staging-jmaj-projects.vercel.app/what-we-store) explains the rest in plain words.

## How it works

- **Reading recipes:** most recipe sites publish structured `Recipe` data for search engines. The server fetches the page (public addresses only, every redirect checked) and reads that. Nothing is made up; missing parts are flagged for you to fill in.
- **Guests and accounts:** guests use `localStorage`; accounts use Supabase with row-level security, so people can only ever reach their own recipes. The same validation runs either way.
- **Stack:** Next.js, React, TypeScript, Tailwind CSS, Supabase, Vitest, Vercel. Free tiers throughout.

| Where | What |
| --- | --- |
| `src/app` | Pages and server actions |
| `src/lib/recipes` | Fetching, parsing, validation, storage |
| `supabase/migrations` | Tables, security policies and functions, run in order |
| `docs` | Vision, roadmap, decisions, test results |
| `AGENTS.md`, `.claude/agents` | The rules and roles the agents work by |

## Run it locally

You'll need Node.js 20+ and a free [Supabase](https://supabase.com) project.

1. In Supabase's SQL editor, run each file in `supabase/migrations` in order. Under Authentication, turn off "Confirm email".
2. Copy `.env.example` to `.env.local` and add your project's URL and publishable key.
3. Install and start:

```bash
npm install
npm run dev
```

Open http://localhost:3000. `npm run check` runs lint, type checks, tests and a build.

## License

[MIT](LICENSE)
