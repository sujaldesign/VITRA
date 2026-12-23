import cors from "cors";
import express, { type ErrorRequestHandler, type Request, type Response } from "express";
import helmet from "helmet";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const app = express();
const port = Number(process.env.PORT ?? 10000);
const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:3000,https://vitra-lohakaresujal07-2044.vercel.app")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error("Origin is not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json({ limit: "1mb" }));

type AuthenticatedRequest = Request & { userId: string; userSupabase: SupabaseClient };
type ActivityPayload = {
  activity_kind: string;
  started_at: string;
  duration_seconds: number;
  distance_km: number;
  note: string;
};

app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok", service: "vitra-api", timestamp: new Date().toISOString() });
});

app.get("/api/v1", (_request, response) => {
  response.status(200).json({ name: "VITRA API", version: "v1", status: "ready" });
});

app.use("/api/v1/activity-sessions", async (request, response, next) => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    response.status(503).json({ error: { code: "DATABASE_NOT_CONFIGURED", message: "Activity storage is not configured on the API." } });
    return;
  }

  const authorization = request.header("authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    response.status(401).json({ error: { code: "UNAUTHORIZED", message: "A valid access token is required." } });
    return;
  }

  try {
    const token = match[1];
    const authClient = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await authClient.auth.getUser(token);
    if (error || !data.user) {
      response.status(401).json({ error: { code: "UNAUTHORIZED", message: "The access token is invalid or expired." } });
      return;
    }

    const userSupabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const authenticatedRequest = request as AuthenticatedRequest;
    authenticatedRequest.userId = data.user.id;
    authenticatedRequest.userSupabase = userSupabase;
    next();
  } catch {
    response.status(500).json({ error: { code: "AUTH_VALIDATION_FAILED", message: "Could not validate the access token." } });
  }
});

app.get("/api/v1/activity-sessions", async (request, response) => {
  const { data, error } = await (request as unknown as AuthenticatedRequest).userSupabase
    .from("activity_sessions")
    .select("id, activity_kind, started_at, duration_seconds, distance_km, note")
    .order("started_at", { ascending: false })
    .limit(200);
  if (error) {
    response.status(500).json({ error: { code: "ACTIVITY_READ_FAILED", message: "Could not load activity sessions." } });
    return;
  }
  response.status(200).json({ data: data ?? [] });
});

app.post("/api/v1/activity-sessions", async (request, response) => {
  const body = request.body as Partial<ActivityPayload> | undefined;
  const validDate = typeof body?.started_at === "string" && !Number.isNaN(Date.parse(body.started_at));
  const valid = typeof body?.activity_kind === "string" && body.activity_kind.trim().length > 0 && body.activity_kind.length <= 40
    && validDate && Number.isInteger(body?.duration_seconds) && Number(body?.duration_seconds) >= 0
    && Number.isFinite(body?.distance_km) && Number(body?.distance_km) >= 0
    && typeof body?.note === "string" && body.note.length <= 1000;
  if (!valid) {
    response.status(400).json({ error: { code: "INVALID_ACTIVITY", message: "Activity fields are missing or invalid." } });
    return;
  }

  const payload = body as ActivityPayload;
  const authenticatedRequest = request as AuthenticatedRequest;
  const { data, error } = await authenticatedRequest.userSupabase
    .from("activity_sessions")
    .insert({
      user_id: authenticatedRequest.userId,
      activity_kind: payload.activity_kind.trim(),
      started_at: payload.started_at,
      duration_seconds: payload.duration_seconds,
      distance_km: payload.distance_km,
      note: payload.note,
    })
    .select("id, activity_kind, started_at, duration_seconds, distance_km, note")
    .single();

  if (error) {
    response.status(500).json({ error: { code: "ACTIVITY_SAVE_FAILED", message: "Could not save the activity session." } });
    return;
  }
  response.status(201).json({ data });
});

app.delete("/api/v1/activity-sessions/:id", async (request, response) => {
  const { error } = await (request as unknown as AuthenticatedRequest).userSupabase
    .from("activity_sessions")
    .delete()
    .eq("id", request.params.id);
  if (error) {
    response.status(500).json({ error: { code: "ACTIVITY_DELETE_FAILED", message: "Could not delete the activity session." } });
    return;
  }
  response.status(204).send();
});

app.use((_request, response) => {
  response.status(404).json({ error: { code: "NOT_FOUND", message: "The requested API endpoint does not exist." } });
});

const errorHandler: ErrorRequestHandler = (error: unknown, _request: Request, response: Response, _next) => {
  if (error instanceof Error && error.message === "Origin is not allowed by CORS") {
    response.status(403).json({ error: { code: "CORS_ORIGIN_DENIED", message: "This origin is not allowed." } });
    return;
  }
  response.status(500).json({ error: { code: "INTERNAL_SERVER_ERROR", message: "An unexpected error occurred." } });
};
app.use(errorHandler);

app.listen(port, "0.0.0.0", () => {
  console.log(`VITRA API listening on port ${port}`);
});
