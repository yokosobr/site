import type { Metadata } from "next";
import { getRanking } from "@/lib/steam";
import GameSearch from "@/components/GameSearch";
import ChatBot from "@/components/ChatBot";
import { TrendingGrid } from "@/components/Sections";
import { EmptyState } from "@/components/Skeletons";

export const revalidate = 60;
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ranking Steam — Top 100 jogos mais jogados",
  description:
    "Ranking ao vivo dos 100 jogos mais jogados na Steam, com jogadores agora, pico de hoje, preço em reais e as maiores subidas da semana no Top 100. Dados reais da API oficial da Steam, atualizados a cada minuto.",
  alternates: { canonical: "/ranking", languages: { "pt-BR": "/ranking" } },
  openGraph: {
    title: "Ranking Steam — Top 100 jogos mais jogados | GameRank Brasil",
    description:
      "Os 100 jogos mais jogados na Steam agora, com jogadores, pico de hoje, preço em reais e quem mais subiu na semana.",
    type: "website",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary",
    title: "Ranking Steam — Top 100 | GameRank Brasil",
    description: "Os 100 jogos mais jogados na Steam agora, com pico de hoje e preço em reais.",
  },
};

const SITE_URL = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://site-noticias-publico.vercel.app";

export default async function RankingPage() {
  const updatedAt = new Date().toISOString();
  const { games } = await getRanking(100).catch(() => ({ games: [], stale: true }));
  // Maiores subidas do Top 100: só quem realmente subiu na semana
  // (last_week_rank - rank > 0), direto do ranking ao vivo — nada inventado.
  const movement = (g: (typeof games)[number]) => (g.players.last_week_rank ?? g.rank) - g.rank;
  const pureClimbers = games
    .filter((g) => movement(g) > 0)
    .sort((a, b) => movement(b) - movement(a) || b.players.current - a.players.current)
    .slice(0, 10);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Top 100 jogos mais jogados na Steam",
    itemListElement: games.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.name, url: `${SITE_URL}/jogo/${g.slug}` })),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Ranking Steam — Top 100", item: `${SITE_URL}/ranking` },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <header className="topbar">
        <a href="/" className="brand"><span className="logo-mark">GR</span> GameRank <span>Brasil</span></a>
        <nav aria-label="Seções"><a href="/">Início</a><a href="/promocoes">Promoções</a><a href="/gratis">Grátis</a><a href="/noticias">Notícias</a></nav>
      </header>
      <main>
        <div className="hero">
          <h1>Ranking Steam — Top 100</h1>
          <p>Os jogos com mais jogadores online na Steam agora, com jogadores, pico de hoje, preço e gráfico. Fonte: API oficial da Steam.</p>
        </div>
        <section aria-label="Jogos em alta no Top 100">
          <h2>🚀 Jogos em alta no Top 100</h2>
          <p className="section-intro">
            As maiores subidas da semana dentro do Top 100: a diferença entre a
            posição de hoje e a da semana passada, direto da API oficial da
            Steam. Nenhum jogo aqui é inventado — se ninguém subiu, a seção
            avisa.
          </p>
          {pureClimbers.length > 0 ? (
            <TrendingGrid games={pureClimbers} />
          ) : (
            <EmptyState icon="🚀" title="Nenhuma subida forte esta semana" text="Nenhum jogo do Top 100 subiu de posição em relação à semana passada. Volte depois — o ranking atualiza a cada minuto." />
          )}
        </section>
        <section><GameSearch games={games} updatedAt={updatedAt} /></section>
      </main>
      <footer><p>Dados de jogadores: Steam Web API oficial (Valve).</p></footer>
      <ChatBot />
    </>
  );
}
