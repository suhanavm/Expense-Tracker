# Security

## Checklist
- [x] RLS enabled on every table
- [x] Policy on each table limits access to rows where user_id matches the signed-in user
- [x] Tested with two separate accounts: neither can see the other's data
- [x] Frontend uses only the anon key
- [ ] Service role key exists only in Edge Function secrets
- [x] .env is in .gitignore and never committed
- [ ] Email confirmation enabled in hosted Supabase Auth settings (the Register
  form handles both session and "check your email" results)
- [ ] Allowed redirect URLs limited to the real site and local dev (set in
  hosted Supabase Auth settings; local Vite runs on 127.0.0.1:5173)
- [ ] Storage bucket is private, with access limited to the owner's folder
- [ ] Password rules set in hosted Supabase Auth settings (client enforces 8+
  chars)

## Keys
| Key | Where it may be used |
|---|---|
| Project URL | Frontend and backend |
| Anon key | Frontend |
| Service role key | Edge Functions only, never in the frontend |

## Data Protection
- No sensitive data in the browser console or error messages.
- No financial data in URLs.
- Receipts are accessed through short-lived signed links.

## Before Every Release
1. Re-run the two-account isolation test.
2. Confirm no secrets appear in the repository history.
3. Review any new table or Edge Function for missing RLS or exposed keys.

## If a Key Leaks
1. Rotate the key in the Supabase dashboard immediately.
2. Update the value in hosting and Edge Function secrets.
3. Check logs for unusual activity.