import { badParam, err, guard, ok, parseLimit } from "@/lib/api";
import { getNews } from "@/lib/news";

export const revalidate = 900;

// GET /api/news?limit=20&source=ign-brasil|pc-gamer
export async function GET(req: Request) {
  const g = guard(req);
  if (g) return g;
  const limit = parseLimit(req, 20, 50);
  if (limit === null) return badParam("?limit deve ser um inteiro entre 1 e 50.");
  const source = new URL(req.url).searchParams.get("source") || undefined;
  if (source && source !== "ign-brasil" && source !== "pc-gamer") {
    return badParam("?source deve ser 'ign-brasil' ou 'pc-gamer'.");
  }
  const { items, stale } = await getNews(limit, source);
  if (items.length === 0) {
    return err(502, "UPSTREAM_UNAVAILABLE", "As fontes de notícias não responderam — tente de novo em 1 minuto.", { stale: true, retryAfter: 60 });
  }
  return ok(items, { source: "rss: IGN Brasil + PC Gamer", stale, maxAge: 60 });
}

export async function POST() {
  return err(405, "METHOD_NOT_ALLOWED", "Use GET.");
}
