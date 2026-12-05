import { badParam, err, guard, ok, parseLimit } from "@/lib/api";
import { getRanking } from "@/lib/steam";

export const revalidate = 60;

// GET /api/ranking?limit=25&sort=current|peak
// sort=current (padrão): ordem do ranking oficial. sort=peak: por pico de 24h.
export async function GET(req: Request) {
  const g = guard(req);
  if (g) return g;
  const limit = parseLimit(req, 25, 100);
  if (limit === null) return badParam("?limit deve ser um inteiro entre 1 e 100.");
  const sort = new URL(req.url).searchParams.get("sort") || "current";
  if (sort !== "current" && sort !== "peak") {
    return badParam("?sort deve ser 'current' ou 'peak'.");
  }
  const { games, stale } = await getRanking(100);
  if (games.length === 0) {
    return err(502, "UPSTREAM_UNAVAILABLE", "A Steam não respondeu — tente de novo em 1 minuto.", { stale: true, retryAfter: 60 });
  }
  const data = (sort === "peak" ? [...games].sort((a, b) => b.players.peak_24h - a.players.peak_24h) : games).slice(0, limit);
  return ok(data, { source: "steam-web-api (ISteamChartsService)", stale, maxAge: 60 });
}

export async function POST() {
  return err(405, "METHOD_NOT_ALLOWED", "Use GET.");
}
