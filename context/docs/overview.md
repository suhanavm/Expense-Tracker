# Project Overview: Expense Tracker

## Purpose
A web app to record income and expenses, set monthly budgets, and see where money goes. Goal: fast, simple, secure, with minimal backend code.

## Core Features
- Signup, login, profile
- Add, edit, delete income and expenses
- Categories with colors
- Monthly budgets with overspend alerts
- Dashboard with charts (by category, monthly trend)
- Filters, search, CSV export
- Later: receipt uploads, recurring transactions, multi-currency, realtime sync, PWA

## Tech Stack
- Frontend: React, Vite, TypeScript, Tailwind CSS, React Router
- Data: TanStack Query, supabase-js, Zod
- Charts: Recharts
- Backend: Supabase (Postgres, Auth, Storage, Edge Functions, pg_cron)
- Testing: Vitest, Playwright
- Hosting: Vercel or Netlify (frontend), Supabase (backend)

## Folder Structure
- README.md: public project readme (root)
- context/PROMPT.md: rules, session-start instructions, and all build phases
- context/docs/: project reference files
  - OVERVIEW.md, ARCHITECTURE.md, TASK.md
  - DATABASE.md, SECURITY.md, DEPLOYMENT.md
- src/: React app
- supabase/: migrations and Edge Functions
- .env.example: required environment variables

## Reading Order
1. context/PROMPT.md
2. context/docs/OVERVIEW.md
3. context/docs/ARCHITECTURE.md
4. context/docs/TASK.md

Then open DATABASE.md, SECURITY.md, or DEPLOYMENT.md only when the task needs them. Work only on items listed in TASK.md.

## Current Status
Phase 2 (Core Features) is complete. See context/docs/TASK.md and ask for
confirmation before starting Phase 3.