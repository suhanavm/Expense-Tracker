# Prompt: Expense Tracker

## How to use this file
Read the Working Rules below first. Then find the phase marked "Current phase"
in context/docs/TASK.md and follow only that section.
Do not start the next phase until I confirm the current one is done.

Every phase ends the same way:
- Tick finished items in context/docs/TASK.md
- Add a short changelog note
- List anything you were unsure about

Ask me before adding a new dependency or changing the architecture.

---

## Working Rules

### Required knowledge
React with hooks, TypeScript, Supabase (Auth, RLS, Storage, Edge Functions),
PostgreSQL, Tailwind CSS, TanStack Query, Zod.

### Coding conventions
- TypeScript everywhere
- One component per file, PascalCase names
- Hooks start with "use" and live in the hooks folder
- Pages stay thin: logic in hooks, display in components
- Validate all form input with Zod before sending it to Supabase
- No hardcoded secrets or URLs; use environment variables

### Data rules
- Money is stored as integer cents, never floats or decimals
- Format money only at display time
- Every table has user_id and Row Level Security enabled
- Schema changes go through migration files, never manual edits

### Security rules
- The frontend uses only the anon key
- The service role key is used only inside Edge Functions
- Never disable RLS to make something work
- Never commit .env files
- Never ask me to paste a real key into chat. Tell me the variable name or
  give me the exact steps, and I will add the value myself.

### Working style
- Small, focused changes
- Update docs when behavior or structure changes
- Read context/docs/DATABASE.md before database work,
  context/docs/SECURITY.md before finishing any feature that touches data,
  and context/docs/DEPLOYMENT.md before release work

### Definition of done (applies to every feature)
- Works end to end
- Handles loading, empty, and error states
- Works on mobile screen sizes
- RLS verified: a second user cannot see the first user's data
- Docs updated

### Suggested agent variant
- low: scaffolding, layout, renaming, simple UI
- high: normal feature work, default choice
- max: RLS policies, report SQL, security reviews, or a bug that high failed
  to fix twice

---

## Phase 1: Foundation

### Goal
Set up the project and a secure database, and prove that data isolation works.

### Read first
context/docs/OVERVIEW.md, context/docs/ARCHITECTURE.md,
context/docs/DATABASE.md, context/docs/TASK.md (Phase 1)

### Tasks
1. Create the Supabase project structure in the repo and set up development
   with the Supabase CLI against a hosted Supabase project.
2. Create a React + Vite project with TypeScript, Tailwind CSS, and React
   Router.
3. Create the folder structure: pages, components, hooks, lib, schemas.
4. Add .env.example with the required Supabase variables.
5. Write the migration for profiles, categories, transactions, and budgets,
   including indexes and constraints.
6. Add RLS policies to every table.
7. Set up the Supabase client in one file in the lib folder.
8. Test with two users to confirm neither can see the other's data.

### Requirements
- Use the anon key only. Tell me the variable names and I will add the
  values myself.
- Keep all Supabase client setup in the one lib file.
- Each migration that adds a table must also enable RLS and add its policy.
- Money columns are integer cents.

### Out of scope
Authentication screens, any feature UI, charts, budgets logic, Storage,
Edge Functions.

### Done when
- The app loads and reaches the database
- All four tables exist with RLS enabled
- The two-user test passes
- No keys appear in any committed file

Suggested variant: low for scaffolding, high for the migration, max for RLS
and the isolation test.

---

## Phase 2: Core Features

### Goal
Deliver a usable tracker: sign up, then manage categories and transactions.

### Read first
context/docs/OVERVIEW.md, context/docs/DATABASE.md,
context/docs/SECURITY.md, context/docs/TASK.md (Phase 2)

### Tasks
1. Build signup, login, logout, and protected routes with Supabase Auth.
2. Create a profile row for each new user.
3. Build categories management: add, edit, delete, with a color.
4. Build transactions: add, edit, delete, and a list sorted by date.
5. Add filters (date range, category, type) and search by note.
6. Wire all data access through TanStack Query hooks.
7. Add loading, error, and empty states, with skeleton loaders on lists.
8. Validate every form with Zod and show clear error messages.

### Requirements
- Amounts are typed in normal currency format and converted to cents
  before saving.
- Format money for display in one helper function only.
- Handle expired sessions by sending the user back to login.
- Mobile-first layout.

### Out of scope
Dashboard, charts, budgets, receipts, CSV export, recurring transactions.

### Done when
- A new user can sign up and add, edit, and delete transactions
- Filters and search return correct results
- A second account sees none of the first account's data
- Loading, error, and empty states are visible when tested

Suggested variant: high for auth, CRUD, and filters; low for simple forms
and layout.

---

## Phase 3: Insights

### Goal
Show where the money goes and warn when budgets are exceeded.

### Read first
context/docs/ARCHITECTURE.md, context/docs/DATABASE.md,
context/docs/TASK.md (Phase 3)

### Tasks
1. Create a database function that returns, for a month: total income, total
   expenses, spend per category, and a trend.
2. Build the dashboard with summary cards, a spend-by-category chart, and a
   monthly trend chart using Recharts.
3. Build budgets management: set a limit per category per month.
4. Show budget progress bars with remaining amount.
5. Create an Edge Function and a scheduled job (pg_cron) that checks budgets
   and sends an overspend alert.
6. Add a month selector that updates every number and chart on screen.

### Requirements
- Reports come from the database function. The client must not add up raw
  rows.
- Charts must stay readable on small phones, and color is never the only
  signal.
- The service role key is used only inside the Edge Function. Give me the
  exact steps to set it as a Supabase secret myself.
- Reject invalid input in the Edge Function.

### Out of scope
Receipts, CSV export, recurring transactions, multi-currency, realtime sync.

### Done when
- Dashboard totals match the raw transactions for at least three months
- Budget bars update when transactions change
- An overspend alert is triggered in a test
- The function runs only for the signed-in user's own data

Suggested variant: max for the report function, high for budgets and alerts,
low to high for chart UI.

---

## Phase 4: Polish and Launch

### Goal
Add the remaining features, test, review security, and deploy safely.

### Read first
context/docs/SECURITY.md, context/docs/DEPLOYMENT.md,
context/docs/ARCHITECTURE.md, context/docs/TASK.md (Phase 4)

### Tasks
1. Add receipt uploads to a private Storage bucket, limited to each user's
   own folder, viewed through short-lived signed links.
2. Add CSV export through an Edge Function.
3. Add tests for money conversion, form validation, and the report function.
4. Add an end-to-end test for the main flow: sign up, add a transaction, see
   it on the dashboard.
5. Set up CI to run tests on every push.
6. Review the whole repo for leaked secrets, hardcoded URLs, and unused
   environment variables. Report findings before changing anything.
7. Run the full context/docs/SECURITY.md checklist and report the results.
8. Prepare production settings and give me a deployment checklist for the
   frontend host and Supabase.
9. Write the final README.

### Requirements
- Do not deploy or run commands that change my accounts without telling me
  first.
- Never print or log secrets.
- Keep the Storage bucket private.
- Restrict allowed Auth redirect URLs and origins to my real domains.
- Enable daily backups and tell me how to test a restore.
- Keep optional features separate from the required launch tasks.

### Optional (only if I say yes)
Recurring transactions, multi-currency, realtime sync, PWA.

### Out of scope
New features beyond the optional list.

### Done when
- Receipts upload and open only for their owner
- CSV export matches the on-screen data
- Tests pass in CI
- No secrets in the repo history or the built frontend
- The deployment checklist is complete and in the README

Suggested variant: high for features and tests, max for the security review,
low for deployment steps.