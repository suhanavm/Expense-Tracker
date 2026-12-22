-- Initial schema: profiles, categories, transactions, and budgets.
-- Money is stored as integer cents. Every table has RLS enabled and
-- owner-only policies.

-- profiles -------------------------------------------------------------------
-- One profile per auth user; profile.id is the auth user id.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  currency text not null default 'INR'
    constraint profiles_currency_format_check check (currency ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Users can delete own profile"
  on public.profiles for delete
  to authenticated
  using ((select auth.uid()) = id);

-- categories -----------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null
    constraint categories_name_not_blank_check check (length(btrim(name)) > 0),
  type text not null
    constraint categories_type_check check (type in ('expense', 'income')),
  color text not null default '#6b7280'
    constraint categories_color_format_check check (color ~ '^#[0-9A-Fa-f]{6}$'),
  constraint categories_id_user_id_key unique (id, user_id)
);

create index categories_user_id_idx on public.categories (user_id);

alter table public.categories enable row level security;

create policy "Users can view own categories"
  on public.categories for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own categories"
  on public.categories for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own categories"
  on public.categories for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own categories"
  on public.categories for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- transactions ---------------------------------------------------------------
-- Composite foreign key keeps category ownership aligned with user_id.
-- Deleting a category clears only category_id on affected transactions.
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid,
  amount_cents integer not null
    constraint transactions_amount_positive_check check (amount_cents > 0),
  type text not null
    constraint transactions_type_check check (type in ('expense', 'income')),
  note text,
  receipt_path text,
  date date not null default current_date,
  created_at timestamptz not null default now(),
  constraint transactions_category_owner_fkey
    foreign key (category_id, user_id)
    references public.categories (id, user_id)
    on delete set null (category_id)
);

create index transactions_user_id_date_idx
  on public.transactions (user_id, date desc);

create index transactions_category_id_user_id_idx
  on public.transactions (category_id, user_id);

alter table public.transactions enable row level security;

create policy "Users can view own transactions"
  on public.transactions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own transactions"
  on public.transactions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own transactions"
  on public.transactions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own transactions"
  on public.transactions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- budgets --------------------------------------------------------------------
-- One budget per user, category, and month. month must be the first day.
create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid not null,
  month date not null
    constraint budgets_month_first_day_check
    check (month = date_trunc('month', month::timestamp)::date),
  limit_cents integer not null
    constraint budgets_limit_positive_check check (limit_cents > 0),
  constraint budgets_user_category_month_key
    unique (user_id, category_id, month),
  constraint budgets_category_owner_fkey
    foreign key (category_id, user_id)
    references public.categories (id, user_id)
    on delete cascade
);

create index budgets_category_id_user_id_idx
  on public.budgets (category_id, user_id);

alter table public.budgets enable row level security;

create policy "Users can view own budgets"
  on public.budgets for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own budgets"
  on public.budgets for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own budgets"
  on public.budgets for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own budgets"
  on public.budgets for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Table privileges ------------------------------------------------------------
-- RLS still restricts rows; anon gets no policies, so it sees no rows.
grant select, insert, update, delete
  on public.profiles, public.categories, public.transactions, public.budgets
  to authenticated;
