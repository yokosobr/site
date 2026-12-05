// Simple in-memory per-IP rate limit for the public API (60 req/min/IP).
// Best-effort on serverless; Vercel's own platform limits apply on top.
const hits = new Map<string, { count: number; windowStart: number }>();
const LIMIT = 60;
const WINDOW_MS = 60_000;

export function rateLimitOk(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    hits.set(ip, { count: 1, windowStart: now });
    return true;
  }
  entry.count += 1;
  return entry.count <= LIMIT;
}

export function clientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}
