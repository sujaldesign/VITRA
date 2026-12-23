# VITRA

**Performance is a lifestyle.**

VITRA is a minimal, dark-first health and performance tracking experience.

## Stack
- React + TypeScript + Vite
- Supabase Auth
- Supabase managed PostgreSQL with Row Level Security
- pnpm

## Quick start
```bash
corepack enable
corepack prepare pnpm@10.0.0 --activate
pnpm install
cp .env.example .env.local
pnpm dev
```

Add your Supabase project URL and public anon/publishable key to `.env.local`. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for database migration, Auth configuration, security requirements and validation.

Never expose a Supabase service-role key in the frontend or commit credentials.

## Current capabilities
- Responsive health-inspired login and signup UI.
- Supabase email/password authentication and persistent sessions.
- Profile creation trigger and per-user profile RLS.
- Authenticated activity session storage in PostgreSQL.
- Local dashboard preview when Supabase is not configured.

## Validation
```bash
pnpm typecheck
pnpm build
```
