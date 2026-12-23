# Current Tasks

Current phase: Phase 2, Core Features
Phase details and rules: context/PROMPT.md

## To Do
- (none)

## In Progress
- (none)

## Done
- [x] Project overview and context files drafted
- [x] Phase 1: Foundation (Supabase setup, schema, RLS, client, isolation test)
- [x] Build signup, login, logout, and protected routes with Supabase Auth
- [x] Create a profile row for each new user
- [x] Build categories management: add, edit, delete, with a color
- [x] Build transactions: add, edit, delete, and a list sorted by date
- [x] Add filters (date range, category, type) and search by note
- [x] Wire all data access through TanStack Query hooks
- [x] Add loading, error, and empty states, with skeleton loaders on lists
- [x] Validate every form with Zod and show clear error messages

## Blocked / Questions
- This environment has no hosted Supabase project credentials configured, so
  the app could not be run end to end against a live hosted project here. The
  migrations (including the signup profile trigger) and two-user RLS isolation
  test pass against a temporary local PostgreSQL 19 instance with Supabase's
  `auth.uid()` and the `anon` / `authenticated` roles simulated, and the
  production build passes. To run against your hosted project, link it with
  `npx supabase link --project-ref <ref>`, push migrations with
  `npx supabase db push`, add `.env`, and run `npm run db:test:rls` (or the SQL
  Editor) and test the UI flow.
- The repository root detected by git is `C:\Users\LENOVO`, not this project
  folder, and files show as staged in that parent repo. No commit was made and
  no secrets are present. Consider initializing a dedicated git repo in the
  project folder.
- Supabase Auth email confirmations and password rules still need to be
  enabled in the hosted Supabase Auth settings before release; the Register
  form handles both session and "check your email" results.
- `profiles` uses `id = auth.uid()` as its owner column (per DATABASE.md) rather
  than a separate `user_id`. The profile row is created by an
  `auth.users` trigger from the signup name metadata, with an email-prefix
  fallback.
- Category deletion makes linked transactions uncategorised (database
  `on delete set null`) and removes its budgets; the UI confirms this before
  deleting.

## Changelog
- Documentation cleanup: aligned docs, prompts, test instructions, and package
  scripts with the hosted Supabase project workflow via the Supabase CLI.
- Phase 2 complete: added TanStack Query and Zod, Supabase Auth signup/login/
  logout with protected and public-only routes, session-expired handling,
  profile trigger migration, categories CRUD with colors, transactions CRUD
  with integer-cent money parsing and formatting, date/category/type filters
  plus note search, and loading/skeleton/empty/error states across lists and
  forms.
- Phase 1 complete: scaffolded React + Vite + TypeScript + Tailwind v4 + React
  Router app with pages/components/hooks/lib/schemas, added Supabase CLI project
  config, `.env.example` with `VITE_SUPABASE_URL` and
  `VITE_SUPABASE_ANON_KEY`, initial migration for profiles/categories/
  transactions/budgets with RLS owner-only policies, single-file Supabase client,
  connection-status home page, and a two-user RLS isolation + constraint test
  script (`supabase/tests/rls_isolation.sql`).

## Rules for This File
- Only tasks from the current phase belong here.
- Move an item to Done only when it meets the Definition of Done in context/PROMPT.md.
- When all tasks are done, ask me to confirm, then load the next phase's tasks from context/PROMPT.md.
