/**
 * Minimal browser-side helpers for the public API using native `fetch`
 * (no axios), so public pages don't ship the admin API client.
 * The dashboard and login keep using app/services/apiClient.ts.
 */

const rawUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").trim().replace(/\/+$/, "");
export const PUBLIC_API_BASE = rawUrl.endsWith("/api") ? rawUrl : `${rawUrl}/api`;

/** GET a list endpoint; accepts `{ data: T[] }` or a bare array. Returns [] on any failure. */
export async function fetchPublicList<T>(path: string, timeoutMs = 8000): Promise<T[]> {
  try {
    const res = await fetch(`${PUBLIC_API_BASE}${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return [];
    const body: unknown = await res.json();
    if (Array.isArray(body)) return body as T[];
    if (body && typeof body === "object" && Array.isArray((body as { data?: unknown }).data)) {
      return (body as { data: T[] }).data;
    }
    return [];
  } catch {
    return [];
  }
}

/** Fire-and-forget JSON POST (used for visit tracking). Never throws. */
export async function postPublicJson(path: string, payload: unknown): Promise<void> {
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    try {
      const token = localStorage.getItem("pb_token");
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch {}
    await fetch(`${PUBLIC_API_BASE}${path}`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking: ignore network/API errors.
  }
}
