# Expense Tracker

A web app to record income and expenses, set monthly budgets, and see where money goes.

## Features
- Signup, login, profile
- Add, edit, delete income and expenses
- Categories with colors
- Monthly budgets with overspend alerts
- Dashboard with charts
- Filters, search, CSV export

## Tech Stack
- Frontend: React, Vite, TypeScript, Tailwind CSS, React Router
- Data: TanStack Query, supabase-js, Zod
- Charts: Recharts
- Backend: Supabase (Postgres, Auth, Storage, Edge Functions, pg_cron)
- Hosting: Vercel or Netlify (frontend), Supabase (backend)

## Project Files
- context/PROMPT.md: rules, session-start instructions, and all build phases
- context/docs/OVERVIEW.md: project summary
- context/docs/ARCHITECTURE.md: system design and data model
- context/docs/TASK.md: current task list and phase
- context/docs/DATABASE.md: tables, relationships, migration rules
- context/docs/SECURITY.md: security checklist and key handling
- context/docs/DEPLOYMENT.md: environments, setup, and release steps

## Getting Started
1. Install Docker Desktop (required by the Supabase CLI local stack) and run
   `npm install`.
2. Start local Supabase with `npm run db:start`. This applies the migrations in
   `supabase/migrations/`.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` from `npx supabase status` (local) or your hosted
   Supabase project's API settings (anon/public key only).
4. Start the app with `npm run dev`.

To apply migrations to a hosted project, link it with `npx supabase link` and
run `npx supabase db push`.

## Two-User RLS Test
With local Supabase running, pipe `supabase/tests/rls_isolation.sql` into psql
inside the database container:

```powershell
Get-Content supabase/tests/rls_isolation.sql | docker exec -i supabase_db_Expense-Tracker psql -U postgres -d postgres -v ON_ERROR_STOP=1
```

The script runs in a transaction, asserts that two authenticated users cannot
read or modify each other's rows, checks anonymous access is denied, checks
schema constraints, then rolls back all test data.

## Status
Phase 1 (Foundation) complete. See context/docs/TASK.md for the current phase.