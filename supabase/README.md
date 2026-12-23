# Supabase

This directory holds the Supabase project structure: migrations, seed data,
tests, and (later) Edge Functions. It works with a hosted Supabase project;
commit these files, but leave out local CLI state such as `.temp/` and any file
with secrets, like `functions/.env`.

Typical workflow:

```powershell
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
npm run db:test:rls
```

[Supabase](https://supabase.com) is an open source Postgres development platform.
