# VITRA development

## Prerequisites
- Node.js 18.18 or newer
- Corepack-enabled pnpm 10

## Start the web app
```bash
corepack enable
corepack prepare pnpm@10.0.0 --activate
pnpm install
pnpm dev
```

Vite serves the app at http://localhost:3000.

## Validation
```bash
pnpm typecheck
pnpm build
pnpm preview
```

The current repository is a web frontend foundation. The mobile app, API, database, authentication, GPS/Mapbox and health-provider integrations are not implemented in this branch yet.
