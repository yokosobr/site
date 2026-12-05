import type { Metadata } from "next";
import { getFreeGames, getRanking } from "@/lib/steam";
import { FreeGrid } from "@/components/Sections";
import ChatBot from "@/components/ChatBot";

export const revalidate = 900;
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jogos grátis na Steam — grátis para sempre e em alta",
  description: "Jogos gratuitos de verdade na Steam: grátis para sempre e os grátis que estão em alta no ranking. Verificado na API oficial da Steam.",
  alternates: { canonical: "/gratis", languages: { "pt-BR": "/gratis" } },
};

export default async function GratisPage() {
  const [freeForever, { games }] = await Promise.all([
    getFreeGames(50).catch(() => []),
    getRanking(100).catch(() => ({ games: [], stale: true })),
  ]);
  const top25 = new Set(games.slice(0, 25).map((g) => g.appid));
  const trending = freeForever.filter((g) => top25.has(g.appid));
  return (
    <>
      <header className="topbar">
        <a href="/" className="brand"><span className="logo-mark">GR</span> GameRank <span>Brasil</span></a>
        <nav aria-label="Seções"><a href="/">Início</a><a href="/ranking">Ranking</a><a href="/promocoes">Promoções</a><a href="/noticias">Notícias</a></nav>
      </header>
      <main>
        <div className="hero">
          <h1>Jogos grátis na Steam</h1>
          <p>Jogos gratuitos de verdade — sem período de teste. “Grátis para sempre” são os grátis do ranking; “em alta” são os grátis no Top 25 agora.</p>
        </div>
        <section>
          <h2>🆓 Grátis para sempre</h2>
          <FreeGrid games={freeForever} emptyText="Nenhum jogo grátis no ranking neste momento." />
          <h2 style={{ marginTop: "1.5rem" }}>🔥 Grátis em alta</h2>
          <FreeGrid games={trending} emptyText="Nenhum jogo grátis no Top 25 neste momento." />
        </section>
      </main>
      <footer><p>Dados de jogadores: Steam Web API oficial (Valve).</p></footer>
      <ChatBot />
    </>
  );
}
