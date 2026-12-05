import { NextResponse } from "next/server";
import { clientIp, rateLimitOk } from "@/lib/rate-limit";
import type { ApiEnvelope, ApiErrorBody } from "@/lib/types";

const SOURCE = "steam-web-api";

export function ok<T>(data: T, opts?: { source?: string; stale?: boolean; maxAge?: number }): NextResponse {
  const body: ApiEnvelope<T> = {
    version: "v2",
    updated_at: new Date().toISOString(),
    stale: opts?.stale ?? false,
    source: opts?.source ?? SOURCE,
    data,
  };
  return NextResponse.json(body, {
    headers: {
      "Cache-Control": `public, max-age=${opts?.maxAge ?? 60}, stale-while-revalidate=120`,
    },
  });
}

export function err(
  status: number,
  code: string,
  message: string,
  opts?: { stale?: boolean; retryAfter?: number },
): NextResponse {
  const body: ApiErrorBody = {
    version: "v2",
    updated_at: new Date().toISOString(),
    stale: opts?.stale ?? false,
    source: SOURCE,
    error: { code, message },
  };
  const headers: Record<string, string> = {};
  if (opts?.retryAfter) headers["Retry-After"] = String(opts.retryAfter);
  return NextResponse.json(body, { status, headers });
}

/** GET-only guard + rate limit. Returns a response to return early, or null. */
export function guard(req: Request, method = "GET"): NextResponse | null {
  if (req.method !== method) {
    return err(405, "METHOD_NOT_ALLOWED", `Use ${method}.`, {});
  }
  if (!rateLimitOk(clientIp(req))) {
    return err(429, "RATE_LIMITED", "Muitas requisições — tente de novo em 1 minuto.", { retryAfter: 60 });
  }
  return null;
}

export function parseLimit(req: Request, def: number, max: number): number | null {
  const raw = new URL(req.url).searchParams.get("limit");
  if (raw === null) return def;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > max) return null;
  return n;
}

export function badParam(message: string): NextResponse {
  return err(400, "INVALID_PARAM", message);
}
