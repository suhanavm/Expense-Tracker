# Current Tasks

Current phase: Phase 1, Foundation
Phase details and rules: context/PROMPT.md

## To Do
- (none)

## In Progress
- (none)

## Done
- [x] Project overview and context files drafted
- [x] Create the Supabase project structure and set up local development with the Supabase CLI
- [x] Create the React and Vite project with TypeScript, Tailwind, and React Router
- [x] Create the folder structure: pages, components, hooks, lib, schemas
- [x] Add .env.example with the required Supabase variables
- [x] Write the migration for profiles, categories, transactions, and budgets
- [x] Add RLS policies to every table
- [x] Set up the Supabase client in one file in the lib folder
- [x] Test with two users to confirm data isolation

## Blocked / Questions
- Docker Desktop is not installed on this machine, so `supabase start` could not be
  run here. The migration and two-user isolation test were verified against a
  temporary local PostgreSQL 19 instance with Supabase's `auth.uid()` and the
  `anon` / `authenticated` roles simulated. Please run `npx supabase start` and
  the isolation test command in the README on your machine to confirm through
  the real Supabase local stack and PostgREST.
- The general data rule says every table has `user_id`, but DATABASE.md defines
  `profiles.id` as the auth user id with no `user_id` column. The migration
  follows DATABASE.md and uses `id = auth.uid()` for profile policies. Confirm
  if you want a separate `user_id` column instead.
- The migration adds composite category/user foreign keys so a user cannot link
  another user's category to their own transaction or budget. This is stricter
  than the high-level data model; confirm it is acceptable.
- Profile auto-creation on signup (trigger) was left for Phase 2, where the task
  "Create a profile row for each new user" is listed.
- The repository root detected by git is `C:\Users\LENOVO`, not this project
  folder, and files show as staged in that parent repo. No commit was made and
  no secrets are present. Consider initializing a dedicated git repo in the
  project folder.

## Changelog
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
