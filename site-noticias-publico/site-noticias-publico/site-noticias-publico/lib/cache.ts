// In-memory cache with TTL + stale serving. On Vercel serverless each
// function instance has its own memory, so this is best-effort only —
// the real guarantees come from Next.js `revalidate` + Cache-Control.
// On an upstream failure we serve the stale entry instead of a blank page.
type Entry = { at: number; value: unknown };

const store = new Map<string, Entry>();

export function cacheGet<T>(key: string, ttlMs: number): { value: T; stale: boolean } | null {
  const hit = store.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > ttlMs) return { value: hit.value as T, stale: true };
  return { value: hit.value as T, stale: false };
}

export function cacheGetFresh<T>(key: string, ttlMs: number): T | null {
  const hit = cacheGet<T>(key, ttlMs);
  return hit && !hit.stale ? hit.value : null;
}

export function cacheGetStale<T>(key: string): T | null {
  const hit = store.get(key);
  return hit ? (hit.value as T) : null;
}

export function cacheSet(key: string, value: unknown): void {
  store.set(key, { at: Date.now(), value });
  if (store.size > 200) {
    const first = store.keys().next().value;
    if (first) store.delete(first);
  }
}

export function ttlSeconds(): number {
  const raw = Number(process.env.CACHE_TTL_SECONDS || "60");
  return Number.isFinite(raw) && raw > 0 ? raw : 60;
}
