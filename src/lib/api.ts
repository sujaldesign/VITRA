import { supabase } from "./supabase";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\\/+$/, "");

export const isApiConfigured = Boolean(apiBaseUrl);

export type ApiActivitySession = {
  id: string;
  activity_kind: string;
  started_at: string;
  duration_seconds: number;
  distance_km: number | string;
  note: string | null;
};

export type ApiActivityInput = {
  activity_kind: string;
  started_at: string;
  duration_seconds: number;
  distance_km: number;
  note: string;
};

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!apiBaseUrl) throw new Error("VITRA API URL is not configured.");
  const { data: { session } } = await supabase?.auth.getSession() ?? { data: { session: null } };
  if (!session?.access_token) throw new Error("Please log in again to sync your activity.");
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
      ...init.headers,
    },
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { error?: { message?: string } } | null;
    throw new Error(payload?.error?.message ?? `VITRA API request failed (${response.status}).`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function getApiHealth(): Promise<void> {
  const [healthResponse, rootResponse] = await Promise.all([
    fetch(`${apiBaseUrl}/health`),
    fetch(`${apiBaseUrl}/api/v1`),
  ]);
  if (!healthResponse.ok || !rootResponse.ok) throw new Error("VITRA API health check failed.");
  const health = await healthResponse.json() as { status?: string; service?: string };
  const root = await rootResponse.json() as { name?: string; version?: string; status?: string };
  if (health.status !== "ok" || health.service !== "vitra-api" || root.name !== "VITRA API" || root.version !== "v1") {
    throw new Error("Unexpected response from VITRA API.");
  }
}

export async function getActivitySessions(): Promise<ApiActivitySession[]> {
  const result = await apiRequest<{ data: ApiActivitySession[] }>("/api/v1/activity-sessions");
  return result.data;
}

export async function createActivitySession(input: ApiActivityInput): Promise<ApiActivitySession> {
  const result = await apiRequest<{ data: ApiActivitySession }>("/api/v1/activity-sessions", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return result.data;
}

export async function deleteActivitySession(id: string): Promise<void> {
  await apiRequest<void>(`/api/v1/activity-sessions/${encodeURIComponent(id)}`, { method: "DELETE" });
}
