# AI working rules: JLM Brands

These rules apply to every AI assistant or coding agent that works in this repository: Claude, ChatGPT/Codex, GitHub Copilot, Cursor, Gemini, or any other. Follow them in every session, even if a prompt doesn't mention them. If a request conflicts with these rules, stop and ask Joseph before going ahead.

## This repository

- Live site: https://joe.ag, deployed from `main`.
- No staging site.

## Branches and deploys

- The live branch (named under "This repository" above) deploys to the real site automatically on Railway. Never force-push it, rewrite its history or delete it.
- If this repository has a staging site, do all work on `dev` (or a feature branch merged into `dev`). `dev` deploys to the staging site at `https://<project>.j-m.dev`. Changes reach the live branch only through a pull request from `dev`, after Joseph approves it.
- If this repository has no staging site, push to the live branch only when Joseph has asked for that change to go live in the current session. Otherwise use a branch and open a pull request.
- Check every change on the staging site, or locally, before asking for a merge.

## Secrets

- Never put API keys, passwords, tokens or `.env` files in the repo, a commit, a pull request or a log. Secrets live in Railway variables.
- Never print secret values, even when debugging.

## Data and customers

- Staging has its own database. Never point staging at production data, or production at staging data.
- Never send email, SMS or push notifications to real customers or users from staging, from tests or while debugging.
- Never run destructive database operations (drop, truncate, `drizzle-kit push --force`, mass deletes) against production.

## Infrastructure

- Code: GitHub, `jlmbrands`. Hosting: Railway, one project per site, named after its domain. DNS: Cloudflare for most domains (a few are still at Namecheap).
- Don't change DNS, domains, Railway settings, billing or paid services without Joseph's OK.
- Don't add Replit-specific code (Replit connectors, `REPL_*` variables, `.replit`-dependent behavior). These projects no longer run on Replit.

## Making changes

- Keep changes small and focused, with clear commit messages that say what changed and why.
- Don't remove or rewrite unrelated code.
- Ask before adding new dependencies or services that cost money.
- Keep the JLM Brands copyright notice on every site.

## Ownership

All work in this repository belongs to JLM Brands LLC. © JLM Brands LLC. All rights reserved.
