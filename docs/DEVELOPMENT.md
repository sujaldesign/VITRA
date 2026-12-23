# VITRA development

## Prerequisites
- Node.js 20 LTS or newer
- pnpm 10

## Start the web app
```bash
corepack enable
corepack prepare pnpm@10.0.0 --activate
pnpm install
pnpm dev
```
Vite serves the app at http://localhost:3000.

## Supabase backend setup
VITRA uses Supabase Auth and managed PostgreSQL. The browser receives only the project URL and public anon/publishable key. Never place a Supabase service-role key in a `VITE_*` variable or commit it.

1. Create a Supabase project.
2. In Project Settings -> API, copy the Project URL and public anon/publishable key.
3. Copy `.env.example` to `.env.local` and fill in:
   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
   ```
4. In Supabase Authentication -> URL Configuration, set the local Site URL to `http://localhost:3000` and add your production URL to the redirect allow list.
5. Apply `supabase/migrations/202612240001_initial_profiles.sql` in the Supabase SQL Editor, or link the Supabase CLI to your project and run `supabase db push`.
6. Configure email delivery, email confirmation and production redirect URLs in Supabase Auth. Use a verified sender/domain for production.
7. Restart Vite after changing environment variables.

The migration creates `profiles` and `activity_sessions`, plus row-level security policies restricting user-owned records to their owner.

## Current backend behavior
- Email/password sign-up and sign-in use Supabase Auth.
- Signup stores the display name in auth metadata; a database trigger creates the profile.
- Email confirmation is supported when enabled in Supabase Auth.
- Forgot-password sends a Supabase password reset email.
- Authenticated activity sessions load from and save to PostgreSQL.
- Signing out clears the Supabase session.
- The unauthenticated dashboard preview is available only when Supabase environment variables are not configured.

## Production security checklist
- Keep the service-role key server-side only; never expose it to the browser.
- Keep RLS enabled for every user-owned table and test policies with two separate accounts.
- Set the production Site URL and exact redirect allow-list entries.
- Configure SMTP, sender verification, rate limits and abuse protection in Supabase.
- Add privacy policy, terms, account deletion and data export workflows before public launch.
- Use HTTPS and set deployment environment variables in the hosting provider.
- Enforce constraints in Postgres/RLS; client-side validation is not a security boundary.

## Validation
```bash
pnpm typecheck
pnpm build
pnpm preview
```

## Not yet implemented
GPS/Mapbox, HealthKit/Health Connect, wearable sync, cloud hydration/focus/habit logs, password-change recovery screen, mobile client, server-side AI endpoints, billing and operational monitoring remain future work.
