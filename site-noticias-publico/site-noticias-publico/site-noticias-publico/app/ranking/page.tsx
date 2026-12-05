import type { Metadata } from "next";
import { getRanking } from "@/lib/steam";
import GameSearch from "@/components/GameSearch";
import ChatBot from "@/components/ChatBot";

export const revalidate = 60;
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ranking Steam — Top 100 jogos mais jogados",
  description: "Ranking ao vivo dos 100 jogos mais jogados na Steam: jogadores agora, pico de hoje e preço em reais. Dados da API oficial da Steam.",
  alternates: { canonical: "/ranking", languages: { "pt-BR": "/ranking" } },
};

const SITE_URL = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://site-noticias-publico.vercel.app";

export default async function RankingPage() {
  const updatedAt = new Date().toISOString();
  const { games } = await getRanking(100).catch(() => ({ games: [], stale: true }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Top 100 jogos mais jogados na Steam",
    itemListElement: games.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.name, url: `${SITE_URL}/jogo/${g.slug}` })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="topbar">
        <a href="/" className="brand"><span className="logo-mark">GR</span> GameRank <span>Brasil</span></a>
        <nav aria-label="Seções"><a href="/">Início</a><a href="/promocoes">Promoções</a><a href="/gratis">Grátis</a><a href="/noticias">Notícias</a></nav>
      </header>
      <main>
        <div className="hero">
          <h1>Ranking Steam — Top 100</h1>
          <p>Os jogos com mais jogadores online na Steam agora, com jogadores, pico de hoje, preço e gráfico. Fonte: API oficial da Steam.</p>
        </div>
        <section><GameSearch games={games} updatedAt={updatedAt} /></section>
      </main>
      <footer><p>Dados de jogadores: Steam Web API oficial (Valve).</p></footer>
      <ChatBot />
    </>
  );
}
