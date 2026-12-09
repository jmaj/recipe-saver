# Recipe Saver: showcase checklist

How to open the `staging` site to visitors. Visitors' accounts and recipes go into `recipe-saver-live`; `recipe-saver-test` stays for agents and pull request previews, so agents never see visitors' data.

Everything here is a Planner step: agents don't have, and must never get, the live project's keys. Nothing here costs money; every service stays on its free plan.

**Done means:** in a private browser window that has never signed in to Vercel, the showcase address opens the app (not a Vercel sign-in page). A visitor can save a recipe as a guest, create an account (their recipes move in), and delete it.

## 1. Live database (Supabase, `recipe-saver-live`)
- [ ] SQL editor: run each file from `supabase/migrations/`, one at a time, in order. Each only adds things:
  1. `0001_recipes.sql`: the recipes table and its "own recipes only" rules
  2. `0002_page_read_limit.sql`: the fair-use counter (30 reads an hour)
  3. `0003_delete_my_account.sql`: "Delete my account"
  4. `0004_hardening.sql`: database-side limits, and safe retries when guest recipes move
- [ ] Check: Database, then Functions, lists `allow_page_read`, `delete_my_account` and `limit_recipes_per_user`. Table Editor lists `recipes` (with a `guest_id` column) and `page_reads`.
- [ ] Run `notify pgrst, 'reload schema';` so the API sees the new column straight away.
- [ ] Before running anything, check the address bar shows the live project's ID, not the test one.
- [ ] Authentication, sign-in settings: turn **on** "Allow new users to sign up" and turn **off** "Confirm email". (With confirmation on, sign-up stops with "Creating accounts isn't working right now".)

## 2. Point the `staging` site at the live database (Vercel)
- [ ] Settings, then Environment Variables. Add two, each for **Preview** with the Git branch set to **`staging`** only:
  - `NEXT_PUBLIC_SUPABASE_URL`: the live project's URL
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the live project's publishable key (never the secret or service-role key)

  Both are in Supabase under Project Settings, then API Keys and Data API. Branch-only values override the general Preview ones, so pull request previews keep using the test project.
- [ ] `READ_LIMIT_SALT` is already set for Preview, so `staging` already has it. Nothing to add.
- [ ] Deployments: open the latest `staging` deployment, then "…", then Redeploy. The two values are built into the site, so they only take effect after a redeploy.

## 3. Let visitors in (Vercel)
- [ ] Settings, then Deployment Protection: turn **off** Vercel Authentication.
  - Trade-off: every pull request preview becomes public too. They only use the test project and test recipes.
  - Vercel can exempt just one address instead, but that looks like a paid add-on (not confirmed), so it's out of scope.

## 4. Check it
- [ ] Showcase address: `https://recipe-saver-git-staging-jmaj-projects.vercel.app`
- [ ] Open it in a private window: you land in an empty guest book, with no Vercel or app sign-in.
- [ ] Tell the lead; the lead runs the end-to-end check (guest save, create account, delete) and records it below.

## Optional: a shorter address
- Settings, then Domains: add a free `*.vercel.app` name (for example `recipe-saver-showcase.vercel.app`, if it's free to take) and set its Git branch to `staging`. Not confirmed: which names are available.

## Results
**2026-12-09, on the showcase address:**
- Opened with no login: the app loads, not a Vercel sign-in page.
- As a guest, real recipes were read and saved with ingredients and steps.
- Creating an account moved the guest recipe in ("Moved 1 recipe to your account"), and deleting the account worked. Every test account is gone.
- Those first runs went into the Staging project (`yispdfmhcbknhlxqeyxm`): the `staging`-only values hadn't reached a build yet.
- **Rerun after the fix:** a guest recipe moved into a new account in Prod (`vthbaeakvmsuyxxhsegw`), and deleting the account worked. Pull request previews use Staging. **Done.**

**Tip:** the sign-in cookie's name, `sb-<project id>-auth-token`, shows which project a site uses. Vercel bakes these values in when it builds, so a change only applies after a new build of that branch.
