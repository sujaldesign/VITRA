import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";

const app = express();
const port = Number(process.env.PORT ?? 10000);
const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:3000,https://vitra-lohakaresujal07-2044.vercel.app")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header include health checks and server-to-server calls.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin is not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_request, response) => {
  response.status(200).json({
    status: "ok",
    service: "vitra-api",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/v1", (_request, response) => {
  response.status(200).json({
    name: "VITRA API",
    version: "v1",
    status: "ready",
  });
});

app.use((_request, response) => {
  response.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "The requested API endpoint does not exist.",
    },
  });
});

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  if (error instanceof Error && error.message === "Origin is not allowed by CORS") {
    response.status(403).json({
      error: { code: "CORS_ORIGIN_DENIED", message: "This origin is not allowed." },
    });
    return;
  }

  response.status(500).json({
    error: { code: "INTERNAL_SERVER_ERROR", message: "An unexpected error occurred." },
  });
};

app.use(errorHandler);

app.listen(port, "0.0.0.0", () => {
  console.log(`VITRA API listening on port ${port}`);
});
