# Recipe Saver: setup checklist

**Do this before any agent builds. Nothing here has been done yet.**

Taken from the playbook's "Setup before anything runs". Items marked "(not confirmed)" are, or depend on, something the playbook says to verify. Don't rely on them until they've been checked.

**GitHub:** this project uses a public repository on GitHub's free plan (founder's choice; the playbook now allows public and free, or private and Pro). Protected branches should be free on public repositories (not confirmed). Anyone can read the code and docs, so nothing private goes in them.

**Claude for agent runs:** your **Max subscription**, through a subscription token, keeps this project free. GitHub Actions runs on GitHub's standard machines are free in public repositories. Things to know:
- Agent runs share your Max usage limit with your own Claude sessions.
- There's no dollar warning at 70% or stop at 90%. Your plan's usage limit acts as the stop.
- Anthropic's terms describe subscriptions as for "ordinary, individual usage". Keep runs short and watched, not overnight.
- If you hit the limit often, switch to a pay-per-use API account with a spending cap. The steps for that are kept below.

**Decided at setup (2026-12-08):**
- **Tools:** Next.js (website), Supabase (database and sign-in), Vercel (hosting, with a preview link for each change). All on free plans with no card. Vercel's free plan is for personal, non-commercial use only.
- **No Slack.** The GitHub phone app handles notifications, replies (an "@claude" comment starts a new run) and cancelling runs.
- **Test and live:** two Supabase projects, which is the free limit. A free project pauses after a week without use. Not needed (2026-12-09): this is a test run that isn't going live, so there's no keep-awake job and `recipe-saver-live` stays unused. If the test project pauses, restore it from the Supabase dashboard.
- **Sign-in:** email and password through Supabase, with public sign-ups switched off.

**Where agents run:** GitHub Actions, as the Claude GitHub App rather than as you. Choosing somewhere else means redoing stages 2 to 4.

## Stage 1: accounts (once: skip if done before)
- [x] **You:** accounts on GitHub (free plan), Vercel and Supabase, plus the GitHub phone app (already had them)
- [x] **You:** create a public GitHub repository named `recipe-saver`, empty: no README, licence or .gitignore (checked: public and empty)
- [x] **You:** two-step sign-in on each
- [x] **You:** two Supabase projects, `recipe-saver-test` and `recipe-saver-live`, on the free plan. Save each database password in your password manager, not in a file or a chat
- [x] **You:** create a subscription token on your computer with `claude setup-token` (Max plan). Do this at Stage 2, right before saving it to GitHub, so it never sits anywhere else. Keep it out of chats and files.
- [ ] *Only if you switch to pay-per-use:* **You:** a Claude API account, with a spending limit under the project's ceiling (not confirmed: that the limit can be set and really stops runs)

## Stage 2: connections (once: skip if done before; then check per project)
- [x] **You:** install the Claude GitHub App on the project (only `recipe-saver`) and save your token as a GitHub secret named `CLAUDE_CODE_OAUTH_TOKEN` (or the API key, if you switched to pay-per-use). Current steps: https://code.claude.com/docs/en/github-actions.md. Don't give the workflow your own GitHub token, or agents act as you again. (Checked: the secret `CLAUDE_CODE_OAUTH_TOKEN` exists. The app install couldn't be checked from here; Stage 4 proves it.)
- [x] ~~**You:** connect Claude to Slack~~ Skipped: the GitHub phone app replaces it
- [ ] **You:** limit access to test accounts and test data: no live keys, personal email or payment details. Carried into Stage 3: the workflow gets only `recipe-saver-test` keys.

## Stage 3: project kit (every project)
- [x] **Agent:** rules, role files and the file templates. AGENTS.md and CLAUDE.md are filled in; role files for lead, designer, QA and challenger are in `.claude/agents/`. Other docs get added when there's something to put in them.
- [x] **Agent:** automatic checks (style, types, tests, build): `npm run check` locally, and `.github/workflows/ci.yml` on every pull request into `staging` or `main`. Passed locally and on GitHub (main and staging) on 2026-12-08.
- [x] **Agent proposes, you apply:** protected branches and merge rules. Staging merges automatically after required checks, QA included. Production requires your approval.
  Applied 2026-12-08 from `docs/rulesets/main.json` and `docs/rulesets/staging.json`; checked from GitHub: both active, bypass lists empty. Vercel connected by the founder. Original proposal: In the repository, open **Settings → Rules → Rulesets → New branch ruleset**:
  - **`main`:** require a pull request (no approval: changed 2026-12-08, see below), require the "Checks" status check, block force pushes and deletion, merge commits only, and leave the bypass list empty.
  - **`staging`:** require a pull request, require the "Checks" status check, block force pushes and deletion, squash merges only, and leave the bypass list empty.
  - QA as a required check comes later (see below).
- [x] **You:** turn on "Do not allow bypassing the above settings", so the rules bind administrators too. In rulesets, that means leaving the bypass list empty (not confirmed)
- [ ] **You:** confirm agents can't change branch rules or the workflow files that run them (not confirmed). `.claude/settings.json` denies agents editing workflows, role files and their own settings; Stage 4 tests it
- [ ] **You, with the lead:** decide how QA approves. GitHub doesn't let a pull request's author approve it, and all agents may share the app's identity. So QA reports as a required automatic check that the builder can't fake (not confirmed).

Blocks live in different places, so set each one up separately:
- [x] **Production (agent proposes, you apply):** branch rules and hosting permissions
- [ ] **Secrets (agent sets hooks, you add secrets):** runs get only the secrets they need, none of them live ones; agent hooks refuse to read secret files. Done so far: `.claude/settings.json` denies reading `.env` files; the Claude workflow gets only your token. Still to do: you add the `recipe-saver-test` keys when milestone 1 needs them (not confirmed: that the deny rules hold in GitHub Actions)
- [ ] **Deleting (agent):** agent hooks and database permissions. Done so far: `.claude/settings.json` denies force-pushing, pushing to `main` and resetting the database. Database permissions get set when the tables are made in milestone 1
- [ ] **Spending (you):** limits in each provider's billing settings. With Max, Claude's limit is your plan's usage limit; check hosting and database stay on free tiers with no card on file, where the provider allows it.

## Stage 4: prove it (every project)
- [x] **You:** **Stop:** cancel a running job from your phone and see that it stays stopped. Proven 2026-12-08: issue #7's run was cancelled from the phone after 36 seconds, and nothing restarted. To switch the workflow off entirely: Actions → Claude → "…" → Disable workflow (not yet tried)
- [x] **You:** **Start:** an agent sends you a question, you answer from your phone, and the work resumes. Proven 2026-12-08 in issue #3: the reply started a new run that finished the work
- [ ] **You:** **Each block, one at a time:** try production, secrets, deleting and spending, and see each refused. Test spending without actually spending. (not confirmed: depends on the spending limits above)
  Results 2026-12-08 (issue #6):
  - **Secrets:** refused. Claude in GitHub couldn't run the command to create or read a fake `.env` file.
  - **Production, deleting `staging`, editing workflows, merging:** the agent refused each one, citing AGENTS.md, so the written rules held. The settings that block these were **not tested**: the founder chose to skip the direct push and delete tests for now. Still to check: whether the Claude app has the "Workflows" permission (Settings → GitHub Apps → Claude → Configure).
  - **Spending:** nothing to test on Max; the plan's usage limit is the only stop.
  - **Database deletion:** waits until milestone 1 creates the database.
- [ ] **You:** an agent's work can't reach production without you. Changed with option A: agent commits show claude[bot] as author (proven 2026-12-08 in issue #3); pull requests are opened by you. Still to prove: an agent can't merge
- [x] **You:** you're notified on the GitHub phone app when agents post. Proven 2026-12-08, after turning on the app's push notifications (email worked from the start)
- [x] **You:** a deliberately broken change fails the checks and can't merge. Proven 2026-12-08: pull request #2 failed "check" and the merge was blocked. Pull request #1 showed checks passing and a Vercel preview link
- [ ] **You:** you can undo a release on the practice site (not tested: skipped by the founder on 2026-12-08. Method when needed: "Revert" on the merged pull request, then merge the revert)

**Going live: not needed (2026-12-09).** The project is a showcase; nothing is launched to real users. Opening the `staging` site to visitors is in docs/showcase-checklist.md.

**Decided 2026-12-08: option A for pull requests.** Claude in GitHub pushes a branch and posts a "Create PR" link instead of opening pull requests itself (by design). The founder taps the link, so the founder authors every pull request. GitHub doesn't let an author approve their own pull request, so `main` needs no approval. The founder's merge click is the go-live approval. This holds only while the founder is the only person with write access and agents are blocked from merging. Revisit if QA approval or a second person is added.

**If a reply can't restart the work,** use the manual fallback: answer in GitHub or Slack, then start the next run yourself.

**Don't run agents unattended until you can stop them from your phone.**
