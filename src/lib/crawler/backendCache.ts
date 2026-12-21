const BACKEND_API_URL = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api"
).replace(/\/+$/, "");

export const RESTAURANTS_CACHE_KEY = "restaurants:all";
export const RESTAURANTS_CACHE_TTL_SECONDS = 6 * 60 * 60; // 6 hours

interface BackendCacheReadResponse<T> {
  hit: boolean;
  expired?: boolean;
  key: string;
  payload: T | null;
  updatedAt?: string;
  expiresAt?: string;
}

export async function readBackendCache<T>(
  key: string
): Promise<BackendCacheReadResponse<T> | null> {
  try {
    const res = await fetch(
      `${BACKEND_API_URL}/crawler-cache/${encodeURIComponent(key)}`,
      {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(2500),
      }
    );
    if (!res.ok) return null;
    return (await res.json()) as BackendCacheReadResponse<T>;
  } catch {
    return null;
  }
}

export async function writeBackendCache<T>(
  key: string,
  payload: T,
  ttlSeconds = RESTAURANTS_CACHE_TTL_SECONDS
): Promise<boolean> {
  try {
    const res = await fetch(
      `${BACKEND_API_URL}/crawler-cache/${encodeURIComponent(key)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload, ttlSeconds }),
        signal: AbortSignal.timeout(8000),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}
