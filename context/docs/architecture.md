# Architecture

## Overview
A React single-page app talks directly to Supabase. There is no custom server. Row Level Security in Postgres keeps each user's data private.

## Components
- React SPA: UI, forms, charts, routing
- Supabase Auth: signup, login, sessions
- Supabase Postgres: all data, protected by RLS
- Supabase Storage: receipt images (optional)
- Edge Functions: CSV export, email alerts, anything needing secret keys
- pg_cron: recurring transactions and budget checks

## Data Flow
1. User logs in through Supabase Auth and gets a session.
2. Frontend reads and writes through the Supabase client.
3. Postgres applies RLS so users touch only their own rows.
4. Reports come from a database function returning totals and trends in one call.

## Frontend Structure
- pages: Login, Register, Dashboard, Transactions, Budgets, Settings
- components: forms, tables, charts, budget bars
- hooks: session and data access
- lib: Supabase client setup and helpers
- schemas: Zod validation

## Data Model
- profiles: id, name, currency
- categories: id, user_id, name, type (expense or income), color
- transactions: id, user_id, category_id, amount_cents, type, note, receipt_path, date, created_at
- budgets: id, user_id, category_id, month, limit_cents (unique per user, category, month)

## Indexes
- transactions by user and date
- transactions by category

## Security
- RLS on every table: access only where user_id equals the signed-in user
- Receipts stored in a folder named after the user id, with access limited to that user
- Service role key only in Edge Functions
- Email confirmation enabled; redirect URLs configured

## Key Decisions
- Supabase instead of a custom backend: less code, built-in auth
- Integer cents for money: no rounding errors
- Database function for reports: client does not process raw rows
- Migrations are the single source of truth for the schema

## Related Docs
- Table details: context/docs/DATABASE.md
- Security checklist: context/docs/SECURITY.md
- Deployment: context/docs/DEPLOYMENT.md
- Rules and phases: context/PROMPT.md