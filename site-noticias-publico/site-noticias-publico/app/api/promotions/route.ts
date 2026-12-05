import { badParam, err, guard, ok, parseLimit } from "@/lib/api";
import { getPromotions } from "@/lib/steam";

export const revalidate = 900;

// GET /api/promotions?limit=10&min_discount=50 — ordenado por desconto (maior primeiro).
export async function GET(req: Request) {
  const g = guard(req);
  if (g) return g;
  const limit = parseLimit(req, 10, 50);
  if (limit === null) return badParam("?limit deve ser um inteiro entre 1 e 50.");
  const rawMin = Number(new URL(req.url).searchParams.get("min_discount") || "0");
  if (!Number.isInteger(rawMin) || rawMin < 0 || rawMin > 90) {
    return badParam("?min_discount deve ser um inteiro entre 0 e 90.");
  }
  const { promos, stale } = await getPromotions(limit, rawMin);
  if (promos.length === 0) {
    return err(502, "UPSTREAM_UNAVAILABLE", "A Steam não respondeu — tente de novo em 1 minuto.", { stale: true, retryAfter: 60 });
  }
  return ok(promos, { source: "steam-web-api (Store featuredcategories)", stale, maxAge: 60 });
}

export async function POST() {
  return err(405, "METHOD_NOT_ALLOWED", "Use GET.");
}
