# Database

All tables live in Supabase Postgres. Every table has a user_id linked to the signed-in user, and Row Level Security is enabled on all of them. Exception: `profiles` uses `id` (equal to the auth user id) as its owner column, so its policies check `auth.uid() = id`.

## Tables

### profiles
| Field | Type | Notes |
|---|---|---|
| id | uuid | Same as the auth user id |
| name | text | Display name |
| currency | text | Preferred currency code, default INR |
| created_at | timestamp | Set automatically |

A trigger on `auth.users` creates one profile row per new user using the signup
`name` metadata, falling back to the email prefix. Existing users without a
profile are backfilled by the same migration.

### categories
| Field | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | Owner |
| name | text | e.g. Food, Rent, Salary |
| type | text | expense or income |
| color | text | Used in charts |

### transactions
| Field | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | Owner |
| category_id | uuid | Links to categories; set to empty if the category is deleted |
| amount_cents | integer | Must be greater than zero |
| type | text | expense or income |
| note | text | Optional description |
| receipt_path | text | Optional file location in Storage |
| date | date | Transaction date |
| created_at | timestamp | Set automatically |

### budgets
| Field | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | Owner |
| category_id | uuid | Links to categories |
| month | date | First day of the month |
| limit_cents | integer | Budget cap |

Rule: one budget per user, category, and month.

## Relationships
- A user has many categories, transactions, and budgets.
- A category has many transactions and budgets.
- Deleting a user deletes all their data.

## Indexes
- transactions by user and date (newest first)
- transactions by category

## Reports
A database function returns, for a given month:
- total income and total expenses
- spend per category
- comparison against budgets
- daily or monthly trend

## Migration Rules
- Every change is a new migration file with a clear name.
- Never edit a migration that has already been applied.
- Each migration that adds a table must also enable RLS and add its policy.

## Testing
- `supabase/tests/rls_isolation.sql` verifies two-user isolation, anonymous
  denial, signup profile trigger, constraints, and cascades inside a
  rolled-back transaction.
- Run it against the linked hosted project with `npm run db:test:rls` (or
  `npx supabase db query --remote --yes -f supabase/tests/rls_isolation.sql`),
  or paste it into the Supabase Dashboard SQL Editor.
- `transactions` and `budgets` use composite `(category_id, user_id)` foreign
  keys so categories cannot be linked across users.