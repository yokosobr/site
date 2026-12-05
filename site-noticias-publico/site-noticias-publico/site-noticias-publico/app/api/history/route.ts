import { badParam, guard, ok } from "@/lib/api";
import { getHistory } from "@/lib/history";

// GET /api/history?appid=730 — pontos de jogadores ao longo do tempo.
// Curto prazo e em memória (ver lib/history.ts): numa instância serverless
// o histórico recomeça quando a função é reciclada. Para histórico
// permanente (30/90 dias, estilo SteamDB), ligar Vercel KV / Upstash
// Redis — ver README.md. Nunca inventamos histórico: sem pontos salvos,
// data vem vazia.
export async function GET(req: Request) {
  const g = guard(req);
  if (g) return g;
  const appid = Number(new URL(req.url).searchParams.get("appid") || "");
  if (!appid) return badParam("Informe ?appid=N, ex.: /api/history?appid=730");
  return ok(
    { appid, note: "Histórico de curto prazo (em memória). Para histórico permanente, ver README.md (Vercel KV).", points: getHistory(appid) },
    { source: "steam-web-api (coletado pelo servidor)", maxAge: 60 },
  );
}
