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
Development connects to a hosted Supabase project through the Supabase CLI.

1. Run `npm install`.
2. Create or open a hosted Supabase project (use a separate development project
   if you want to keep production data separate).
3. Link the project with the Supabase CLI:

   ```powershell
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   ```

4. Push the migrations in `supabase/migrations/` to the linked project:

   ```powershell
   npm run db:push
   ```

5. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` from your Supabase project's API settings
   (anon/public key only).
6. Start the app with `npm run dev`.

## Two-User RLS Test
With the hosted Supabase project linked and migrations pushed, run the test
script against it:

```powershell
npm run db:test:rls
```

You can also paste `supabase/tests/rls_isolation.sql` into the Supabase
Dashboard SQL Editor and run it. The CLI command passes `--yes` to confirm
running against the linked remote database.

The script runs in a transaction, asserts that two authenticated users cannot
read or modify each other's rows, checks anonymous access is denied, checks
schema constraints, then rolls back all test data.

## App Routes
- `/register` and `/login`: Supabase Auth forms validated with Zod
- `/transactions`: add/edit/delete transactions, filter by date/category/type,
  search notes, sorted newest date first
- `/categories`: add/edit/delete categories with color and type

Amounts are entered in normal currency format and converted to integer cents
before saving. Display formatting goes through `src/lib/money.ts`.

## Status
Phase 2 (Core Features) complete. See context/docs/TASK.md for the current phase.
