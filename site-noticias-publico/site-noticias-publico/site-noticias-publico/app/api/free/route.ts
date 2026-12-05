import { badParam, err, guard, ok, parseLimit } from "@/lib/api";
import { getFreeGames, getRanking } from "@/lib/steam";

export const revalidate = 900;

// GET /api/free?limit=18&mode=forever|trending
// mode=forever (padrão): grátis para sempre. mode=trending: grátis em alta (no Top 25).
export async function GET(req: Request) {
  const g = guard(req);
  if (g) return g;
  const limit = parseLimit(req, 18, 50);
  if (limit === null) return badParam("?limit deve ser um inteiro entre 1 e 50.");
  const mode = new URL(req.url).searchParams.get("mode") || "forever";
  if (mode !== "forever" && mode !== "trending") {
    return badParam("?mode deve ser 'forever' ou 'trending'.");
  }
  const free = await getFreeGames(100);
  let data = free;
  if (mode === "trending") {
    const { games } = await getRanking(100);
    const top25 = new Set(games.slice(0, 25).map((x) => x.appid));
    data = free.filter((x) => top25.has(x.appid));
  }
  if (data.length === 0) {
    return err(502, "UPSTREAM_UNAVAILABLE", "A Steam não respondeu — tente de novo em 1 minuto.", { stale: true, retryAfter: 60 });
  }
  return ok(data.slice(0, limit), { source: "steam-web-api (is_free verificado)", stale: false, maxAge: 60 });
}

export async function POST() {
  return err(405, "METHOD_NOT_ALLOWED", "Use GET.");
}
