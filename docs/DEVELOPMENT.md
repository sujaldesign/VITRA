# VITRA development

## Prerequisites
- Node.js 20 LTS or newer (the API service currently targets Node.js 22)
- pnpm 10

## Start the web app
```bash
corepack enable
corepack prepare pnpm@10.0.0 --activate
pnpm install
pnpm dev
```
Vite serves the app at http://localhost:3000.

## Supabase setup
VITRA uses Supabase Auth and managed PostgreSQL. The browser receives only the project URL and public anon/publishable key. Never place a Supabase service-role key in a `VITE_*` variable or commit it.

1. Create a Supabase project.
2. In Project Settings -> API, copy the Project URL and public anon/publishable key.
3. Copy `.env.example` to `.env.local` and fill in the Supabase values and the Render API base URL:
   ```dotenv
   VITE_API_BASE_URL=https://YOUR_RENDER_SERVICE.onrender.com
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
   ```
4. In Supabase Authentication -> URL Configuration, set the local Site URL to `http://localhost:3000` and add your production URL to the redirect allow list.
5. Apply `supabase/migrations/202612240001_initial_profiles.sql` in the Supabase SQL Editor, or link the Supabase CLI to your project and run `supabase db push`.
6. Configure email delivery, email confirmation and production redirect URLs in Supabase Auth. Use a verified sender/domain for production.
7. Restart Vite after changing environment variables.

The migration creates `profiles` and `activity_sessions`, plus row-level security policies restricting user-owned records to their owner.

## Render API configuration
The Node.js API is deployed separately from the frontend. In the Render service's Environment settings, set:
- `SUPABASE_URL`: the same Supabase project URL used by the frontend.
- `SUPABASE_ANON_KEY`: the Supabase public anon/publishable key (never the service-role key).
- `CORS_ORIGIN`: the exact Vercel production origin and `http://localhost:3000`, comma-separated.

The API validates the Supabase access token on every activity request and forwards it to Supabase. Database row-level security remains the authorization boundary. The API supports:
- `GET /api/v1/activity-sessions`
- `POST /api/v1/activity-sessions`
- `DELETE /api/v1/activity-sessions/:id`

## Vercel frontend configuration
In Vercel -> Project -> Settings -> Environment Variables, add:
- `VITE_API_BASE_URL`: the exact Render service URL, with no trailing slash.
- `VITE_SUPABASE_URL`: the Supabase project URL.
- `VITE_SUPABASE_ANON_KEY`: the public anon/publishable key.

Apply these to Production and Preview as appropriate, then redeploy the frontend. Vite variables are embedded at build time, so changing them requires a new deployment.

## Current backend behavior
- Email/password sign-up and sign-in use Supabase Auth.
- Signup stores the display name in auth metadata; a database trigger creates the profile.
- Authenticated activity reads, creates and deletes use the Render API when `VITE_API_BASE_URL` is configured.
- The API validates the user's Supabase access token and queries PostgreSQL under the user's RLS policies.
- If the API URL is not configured, the frontend retains its direct Supabase activity-storage fallback.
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
```

## Not yet implemented
GPS/Mapbox, HealthKit/Health Connect, wearable sync, cloud hydration/focus/habit logs, password-change recovery screen, mobile client, server-side AI endpoints, billing and operational monitoring remain future work.
