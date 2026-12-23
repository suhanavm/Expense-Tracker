-- Two-user RLS isolation and constraint tests.
-- Run against the linked hosted Supabase project:
--   npx supabase db query --remote --yes -f supabase/tests/rls_isolation.sql
-- (or `npm run db:test:rls`), or paste this file into the Supabase SQL Editor.
-- Everything runs in one transaction and is rolled back at the end.
-- Any failed assertion raises an error and aborts the script.

begin;

-- Fixed ids for test fixtures ------------------------------------------------
-- user A: 00000000-0000-4000-8000-0000000000a1
-- user B: 00000000-0000-4000-8000-0000000000b2

insert into auth.users (id, email, aud, role, raw_user_meta_data, created_at, updated_at)
values
  ('00000000-0000-4000-8000-0000000000a1', 'rls-user-a@example.test', 'authenticated', 'authenticated', '{"name":"User A"}'::jsonb, now(), now()),
  ('00000000-0000-4000-8000-0000000000b2', 'rls-user-b@example.test', 'authenticated', 'authenticated', '{}'::jsonb, now(), now());

-- The signup trigger must create one profile per new auth user.
do $$
declare
  profile_name text;
begin
  if (select count(*) from public.profiles) <> 2 then
    raise exception 'signup trigger did not create profiles for both users';
  end if;

  select name into profile_name
  from public.profiles
  where id = '00000000-0000-4000-8000-0000000000a1';
  if profile_name <> 'User A' then
    raise exception 'signup trigger did not use metadata name, got %', profile_name;
  end if;

  select name into profile_name
  from public.profiles
  where id = '00000000-0000-4000-8000-0000000000b2';
  if profile_name <> 'rls-user-b' then
    raise exception 'signup trigger did not fall back to email name, got %', profile_name;
  end if;
end $$;

update public.profiles
set currency = 'USD'
where id = '00000000-0000-4000-8000-0000000000b2';

-- Seed one row per table for each user as the table owner (bypasses RLS).
insert into public.categories (id, user_id, name, type, color)
values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000a1', 'Food', 'expense', '#f97316'),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-0000000000b2', 'Salary', 'income', '#22c55e');

insert into public.transactions (id, user_id, category_id, amount_cents, type, note, date)
values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c1', 1234, 'expense', 'A lunch', '2026-12-01'),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000c2', 500000, 'income', 'B salary', '2026-12-01');

insert into public.budgets (id, user_id, category_id, month, limit_cents)
values
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c1', '2026-12-01', 50000),
  ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000c2', '2026-12-01', 1000000);

-- Act as authenticated user A ------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}', true);
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a1', true);

do $$
declare
  n integer;
begin
  select count(*) into n from public.profiles;
  if n <> 1 then raise exception 'A: expected 1 profile, got %', n; end if;

  select count(*) into n from public.profiles where id = '00000000-0000-4000-8000-0000000000b2';
  if n <> 0 then raise exception 'A can see B profile'; end if;

  select count(*) into n from public.categories;
  if n <> 1 then raise exception 'A: expected 1 category, got %', n; end if;

  select count(*) into n from public.transactions;
  if n <> 1 then raise exception 'A: expected 1 transaction, got %', n; end if;

  select count(*) into n from public.budgets;
  if n <> 1 then raise exception 'A: expected 1 budget, got %', n; end if;

  select count(*) into n from public.categories where user_id = '00000000-0000-4000-8000-0000000000b2';
  if n <> 0 then raise exception 'A can see B categories'; end if;

  select count(*) into n from public.transactions where user_id = '00000000-0000-4000-8000-0000000000b2';
  if n <> 0 then raise exception 'A can see B transactions'; end if;

  select count(*) into n from public.budgets where user_id = '00000000-0000-4000-8000-0000000000b2';
  if n <> 0 then raise exception 'A can see B budgets'; end if;
end $$;

-- A cannot update or delete B's rows.
do $$
declare
  affected integer;
begin
  update public.profiles set name = 'Hacked' where id = '00000000-0000-4000-8000-0000000000b2';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'A updated B profile'; end if;

  update public.categories set name = 'Hacked' where id = '00000000-0000-4000-8000-0000000000c2';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'A updated B category'; end if;

  update public.transactions set note = 'Hacked' where id = '00000000-0000-4000-8000-0000000000d2';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'A updated B transaction'; end if;

  update public.budgets set limit_cents = 1 where id = '00000000-0000-4000-8000-0000000000e2';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'A updated B budget'; end if;

  delete from public.categories where id = '00000000-0000-4000-8000-0000000000c2';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'A deleted B category'; end if;

  delete from public.transactions where id = '00000000-0000-4000-8000-0000000000d2';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'A deleted B transaction'; end if;

  delete from public.budgets where id = '00000000-0000-4000-8000-0000000000e2';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'A deleted B budget'; end if;

  delete from public.profiles where id = '00000000-0000-4000-8000-0000000000b2';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'A deleted B profile'; end if;
end $$;

-- A cannot insert rows owned by B or link B's category.
do $$
begin
  begin
    insert into public.categories (user_id, name, type, color)
    values ('00000000-0000-4000-8000-0000000000b2', 'Sneaky', 'expense', '#000000');
    raise exception 'A inserted category for B';
  exception when insufficient_privilege then
    null;
  end;

  begin
    insert into public.transactions (user_id, category_id, amount_cents, type)
    values ('00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000c2', 100, 'expense');
    raise exception 'A inserted transaction for B';
  exception when insufficient_privilege then
    null;
  end;

  begin
    insert into public.budgets (user_id, category_id, month, limit_cents)
    values ('00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000c2', '2026-12-01', 100);
    raise exception 'A inserted budget for B';
  exception when insufficient_privilege then
    null;
  end;

  -- Linking another user's category is rejected by the composite FK.
  begin
    insert into public.transactions (user_id, category_id, amount_cents, type)
    values ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c2', 100, 'expense');
    raise exception 'A linked B category to own transaction';
  exception when foreign_key_violation then
    null;
  end;
end $$;

-- A can insert and update own rows, but cannot move them to B.
do $$
begin
  insert into public.categories (id, user_id, name, type, color)
  values ('00000000-0000-4000-8000-0000000000c3', '00000000-0000-4000-8000-0000000000a1', 'Rent', 'expense', '#3b82f6');

  insert into public.transactions (id, user_id, category_id, amount_cents, type, note, date)
  values ('00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c3', 25000, 'expense', 'A rent', '2026-12-02');

  insert into public.budgets (id, user_id, category_id, month, limit_cents)
  values ('00000000-0000-4000-8000-0000000000e3', '00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c3', '2026-12-01', 30000);

  update public.categories set name = 'Housing' where id = '00000000-0000-4000-8000-0000000000c3';

  begin
    update public.categories set user_id = '00000000-0000-4000-8000-0000000000b2'
    where id = '00000000-0000-4000-8000-0000000000c3';
    raise exception 'A moved category to B';
  exception when insufficient_privilege then
    null;
  end;
end $$;

-- Act as authenticated user B ------------------------------------------------
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated"}', true);
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000b2', true);

do $$
declare
  n integer;
begin
  select count(*) into n from public.profiles;
  if n <> 1 then raise exception 'B: expected 1 profile, got %', n; end if;

  select count(*) into n from public.categories;
  if n <> 1 then raise exception 'B: expected 1 category, got %', n; end if;

  select count(*) into n from public.transactions;
  if n <> 1 then raise exception 'B: expected 1 transaction, got %', n; end if;

  select count(*) into n from public.budgets;
  if n <> 1 then raise exception 'B: expected 1 budget, got %', n; end if;

  select count(*) into n from public.categories where user_id = '00000000-0000-4000-8000-0000000000a1';
  if n <> 0 then raise exception 'B can see A categories'; end if;
end $$;

do $$
declare
  affected integer;
begin
  update public.transactions set note = 'Hacked' where id = '00000000-0000-4000-8000-0000000000d3';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'B updated A transaction'; end if;

  delete from public.categories where id = '00000000-0000-4000-8000-0000000000c3';
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'B deleted A category'; end if;

  begin
    insert into public.categories (user_id, name, type, color)
    values ('00000000-0000-4000-8000-0000000000a1', 'Sneaky', 'expense', '#000000');
    raise exception 'B inserted category for A';
  exception when insufficient_privilege then
    null;
  end;

  begin
    insert into public.budgets (user_id, category_id, month, limit_cents)
    values ('00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000c3', '2026-12-01', 100);
    raise exception 'B linked A category to own budget';
  exception when foreign_key_violation then
    null;
  end;
end $$;

-- Anonymous role cannot read or write any table -------------------------------
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select set_config('request.jwt.claim.sub', '', true);

do $$
declare
  n integer;
begin
  begin
    select count(*) into n from public.profiles;
    if n <> 0 then raise exception 'anon sees profiles'; end if;
  exception when insufficient_privilege then null;
  end;

  begin
    select count(*) into n from public.categories;
    if n <> 0 then raise exception 'anon sees categories'; end if;
  exception when insufficient_privilege then null;
  end;

  begin
    select count(*) into n from public.transactions;
    if n <> 0 then raise exception 'anon sees transactions'; end if;
  exception when insufficient_privilege then null;
  end;

  begin
    select count(*) into n from public.budgets;
    if n <> 0 then raise exception 'anon sees budgets'; end if;
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.categories (user_id, name, type, color)
    values ('00000000-0000-4000-8000-0000000000a1', 'Anon', 'expense', '#000000');
    raise exception 'anon inserted category';
  exception when insufficient_privilege then
    null;
  end;
end $$;

-- Schema constraints and cascades (as table owner) ----------------------------
reset role;

do $$
begin
  -- Money must be positive integer cents.
  begin
    update public.transactions set amount_cents = 0 where id = '00000000-0000-4000-8000-0000000000d1';
    raise exception 'amount_cents = 0 was accepted';
  exception when check_violation then null;
  end;

  begin
    update public.transactions set amount_cents = -100 where id = '00000000-0000-4000-8000-0000000000d1';
    raise exception 'negative amount_cents was accepted';
  exception when check_violation then null;
  end;

  begin
    update public.transactions set type = 'transfer' where id = '00000000-0000-4000-8000-0000000000d1';
    raise exception 'invalid transaction type was accepted';
  exception when check_violation then null;
  end;

  begin
    update public.transactions set amount_cents = '12.5' where id = '00000000-0000-4000-8000-0000000000d1';
    raise exception 'decimal amount_cents was accepted';
  exception when invalid_text_representation or datatype_mismatch then null;
  end;

  begin
    insert into public.budgets (user_id, category_id, month, limit_cents)
    values ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c1', '2026-12-15', 1000);
    raise exception 'budget month not first day was accepted';
  exception when check_violation then null;
  end;

  begin
    insert into public.budgets (user_id, category_id, month, limit_cents)
    values ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c1', '2026-12-01', 0);
    raise exception 'non-positive budget limit was accepted';
  exception when check_violation then null;
  end;

  begin
    insert into public.budgets (user_id, category_id, month, limit_cents)
    values ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c1', '2026-12-01', 9999);
    raise exception 'duplicate budget for user/category/month was accepted';
  exception when unique_violation then null;
  end;

  begin
    insert into public.categories (user_id, name, type, color)
    values ('00000000-0000-4000-8000-0000000000a1', '   ', 'expense', '#000000');
    raise exception 'blank category name was accepted';
  exception when check_violation then null;
  end;

  begin
    insert into public.categories (user_id, name, type, color)
    values ('00000000-0000-4000-8000-0000000000a1', 'Bad color', 'expense', 'red');
    raise exception 'invalid category color was accepted';
  exception when check_violation then null;
  end;
end $$;

-- Deleting a category clears transaction.category_id and removes its budgets.
delete from public.categories where id = '00000000-0000-4000-8000-0000000000c2';

do $$
declare
  n integer;
begin
  select count(*) into n
  from public.transactions
  where id = '00000000-0000-4000-8000-0000000000d2' and category_id is null;
  if n <> 1 then raise exception 'category delete did not null out transaction.category_id'; end if;

  select count(*) into n
  from public.budgets
  where id = '00000000-0000-4000-8000-0000000000e2';
  if n <> 0 then raise exception 'category delete did not cascade delete its budgets'; end if;
end $$;

-- Deleting an auth user removes all of their data.
delete from auth.users where id = '00000000-0000-4000-8000-0000000000a1';

do $$
declare
  n integer;
begin
  select count(*) into n from public.profiles where id = '00000000-0000-4000-8000-0000000000a1';
  if n <> 0 then raise exception 'profile not deleted with user'; end if;

  select count(*) into n from public.categories where user_id = '00000000-0000-4000-8000-0000000000a1';
  if n <> 0 then raise exception 'categories not deleted with user'; end if;

  select count(*) into n from public.transactions where user_id = '00000000-0000-4000-8000-0000000000a1';
  if n <> 0 then raise exception 'transactions not deleted with user'; end if;

  select count(*) into n from public.budgets where user_id = '00000000-0000-4000-8000-0000000000a1';
  if n <> 0 then raise exception 'budgets not deleted with user'; end if;

  -- User B's remaining data is untouched.
  select count(*) into n from public.profiles where id = '00000000-0000-4000-8000-0000000000b2';
  if n <> 1 then raise exception 'user B profile was affected'; end if;
end $$;

do $$
begin
  raise notice 'RLS isolation and schema constraint tests passed.';
end $$;

rollback;
