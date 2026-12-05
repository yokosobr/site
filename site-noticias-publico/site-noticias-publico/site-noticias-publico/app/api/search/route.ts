import { badParam, guard, ok } from "@/lib/api";
import { getRanking } from "@/lib/steam";

// GET /api/search?q=cs2 — busca por nome no top-100 ao vivo.
// GET /api/search?appid=730 — jogo direto pelo appid.
export async function GET(req: Request) {
  const g = guard(req);
  if (g) return g;
  const params = new URL(req.url).searchParams;
  const q = (params.get("q") || "").trim().toLowerCase();
  const appid = Number(params.get("appid") || "");
  if (!q && !appid) return badParam("Informe ?q=nome ou ?appid=N.");
  const { games } = await getRanking(100);
  const data = appid ? games.filter((x) => x.appid === appid) : games.filter((x) => x.name.toLowerCase().includes(q));
  return ok({ query: q || null, appid: appid || null, count: data.length, results: data }, { source: "steam-web-api", maxAge: 60 });
}

export async function POST() {
  return badParam("Use GET.");
}
