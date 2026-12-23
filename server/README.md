# VITRA API

Minimal Node.js API service for VITRA, deployed independently from the Vite frontend.

## Local development

Requires Node.js 22 or newer.

```bash
cd server
npm run dev
```

The service listens on port 10000 by default.

## Routes

- `GET /health` (also `/healthz`) — Render health check.
- `GET /api/v1/status` — API version and configured integration status.
- All other routes return JSON 404 responses.

## Environment

- `PORT` — supplied by Render; defaults to 10000 locally.
- `NODE_ENV` — set to `production` on Render.
- `CORS_ORIGIN` — comma-separated exact frontend origins allowed to call the API.

Do not put Supabase service-role credentials in the browser. The API does not yet use privileged Supabase credentials; add them only when server-side database operations are implemented and protected.
