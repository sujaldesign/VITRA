# VITRA

**Performance is a lifestyle.**

VITRA is a minimal, dark-first health and performance tracking experience.

## Stack
- React + TypeScript + Vite
- Node.js + Express API (Render, Singapore)
- Supabase Auth + PostgreSQL with Row Level Security
- pnpm

## Quick start
```bash
corepack enable
corepack prepare pnpm@10.0.0 --activate
pnpm install
cp .env.example .env.local
pnpm dev
```

Configure the Render API URL and Supabase public project credentials in `.env.local`. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for Render, Vercel and database setup.

Never expose a Supabase service-role key in the frontend or commit credentials.

## Current capabilities
- Responsive health-inspired login and signup UI.
- Supabase email/password authentication and persistent sessions.
- Profile creation trigger and per-user profile RLS.
- Authenticated activity session reads, creates and deletes through the Render API.
- API health status in the dashboard.
- Local dashboard preview when Supabase is not configured.

## Validation
```bash
pnpm typecheck
pnpm build
```
