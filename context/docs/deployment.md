# Deployment

## Environments
| Environment | Frontend | Backend |
|---|---|---|
| Local development | Vite dev server | Supabase hosted project |
| Production | Vercel or Netlify | Supabase hosted project |

Development connects to a hosted Supabase project; migrations are applied with
the Supabase CLI.

## Environment Variables
Listed in .env.example. Required:
- Supabase project URL
- Supabase anon key

Edge Function secrets (set in Supabase, not in the frontend):
- Service role key
- Email provider key (for alerts)

## First-Time Setup
1. Create the hosted Supabase project.
2. Link the local project to it using the Supabase CLI
   (`npx supabase login`, then `npx supabase link --project-ref <ref>`).
3. Push the migrations to the hosted database (`npx supabase db push`).
4. Set Auth redirect URLs for the production domain.
5. Create the private Storage bucket and its policies.
6. Deploy Edge Functions and set their secrets.
7. Connect the Git repository to Vercel or Netlify and add the two frontend variables.

## Release Steps
1. Merge to the main branch after tests pass.
2. Push any new migrations to production first.
3. Deploy Edge Function changes.
4. Frontend deploys automatically from the main branch.
5. Run a quick check: sign in, add a transaction, open the dashboard.

## Rollback
- Frontend: redeploy the previous version from the hosting dashboard.
- Database: add a new migration that reverses the change; do not edit old ones.

## Backups
- Enable daily backups on the Supabase project.
- Test a restore before launch.