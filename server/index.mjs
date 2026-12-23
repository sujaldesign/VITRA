import { createServer } from "node:http";

const port = Number(process.env.PORT || 10000);
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  response.end(JSON.stringify(payload));
}

const server = createServer((request, response) => {
  const origin = request.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Vary", "Origin");
    response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  }

  if (request.method === "OPTIONS") {
    response.writeHead(204);
    response.end();
    return;
  }

  const pathname = new URL(request.url || "/", "http://localhost").pathname;

  if (request.method === "GET" && (pathname === "/health" || pathname === "/healthz")) {
    sendJson(response, 200, {
      status: "ok",
      service: "vitra-api",
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (request.method === "GET" && pathname === "/api/v1/status") {
    sendJson(response, 200, {
      service: "vitra-api",
      apiVersion: "v1",
      environment: process.env.NODE_ENV || "development",
      capabilities: ["health-check"],
      integrations: {
        supabase: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
      },
    });
    return;
  }

  sendJson(response, 404, {
    error: "not_found",
    message: "The requested VITRA API route does not exist.",
  });
});

server.listen(port, "0.0.0.0", () => {
  console.log(`VITRA API listening on port ${port}`);
});

function shutdown(signal) {
  console.log(`${signal} received; shutting down VITRA API`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
