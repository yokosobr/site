import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRanking } from "@/lib/steam";
import GameChart from "@/components/GameChart";
import PlayerChart from "@/components/PlayerChart";
import ChatBot from "@/components/ChatBot";
import GameImage from "@/components/GameImage";

export const revalidate = 60;
export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { games } = await getRanking(100).catch(() => ({ games: [], stale: true }));
  const game = games.find((g) => g.slug === params.slug);
  if (!game) return { title: "Jogo não encontrado | GameRank Brasil" };
  return {
    title: `${game.name} — jogadores agora e pico hoje`,
    description: `${game.name} está em #${game.rank} no ranking da Steam com ${game.players.current.toLocaleString("pt-BR")} jogadores agora. Preço: ${game.price?.formatted ?? "não informado"}.`,
    alternates: { canonical: `/jogo/${game.slug}`, languages: { "pt-BR": `/jogo/${game.slug}` } },
    openGraph: {
      title: `${game.name} — jogadores agora`,
      description: `${game.players.current.toLocaleString("pt-BR")} jogadores agora na Steam.`,
      images: [{ url: game.image, width: 616, height: 353, alt: game.name }],
    },
  };
}

export default async function GamePage({ params }: { params: { slug: string } }) {
  const { games } = await getRanking(100).catch(() => ({ games: [], stale: true }));
  const game = games.find((g) => g.slug === params.slug);
  if (!game) notFound();
  const rise = (game.players.last_week_rank ?? null) !== null ? (game.players.last_week_rank as number) - game.rank : null;
  return (
    <>
      <header className="topbar">
        <a href="/" className="brand"><span className="logo-mark">GR</span> GameRank <span>Brasil</span></a>
        <nav aria-label="Seções"><a href="/">Início</a><a href="/ranking">Ranking</a><a href="/promocoes">Promoções</a><a href="/gratis">Grátis</a><a href="/noticias">Notícias</a></nav>
      </header>
      <main>
        <div className="hero">
          <h1>{game.name}</h1>
          <p>
            #{game.rank} no ranking da Steam ·{" "}
            <span className="num">{game.players.current.toLocaleString("pt-BR")}</span> jogando agora · pico de{" "}
            <span className="num">{game.players.peak_24h.toLocaleString("pt-BR")}</span> hoje
            {rise !== null && rise !== 0 ? ` · ${rise > 0 ? `subiu ${rise}` : `caiu ${-rise}`} posições na semana` : ""}
            {" · "}Preço: {game.price?.formatted ?? "não informado"}
          </p>
        </div>
        <section>
          <div className="card hero-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <GameImage src={game.image} alt={game.name} loading="eager" />
            <div>
              <p>
                <a href={game.url} target="_blank" rel="noreferrer">Ver na Steam →</a>
              </p>
              <p className="muted">
                {game.is_free ? "Jogo grátis." : ""}
                {game.price && game.price.discount_pct > 0 ? ` Em promoção: -${game.price.discount_pct}%.` : ""}
              </p>
              <PlayerChart appid={game.appid} name={game.name} />
            </div>
          </div>
        </section>
        <section aria-label="Gráfico de jogadores">
          <h2>📈 Jogadores ao longo do tempo</h2>
          <div className="card">
            <GameChart appid={game.appid} name={game.name} peak={game.players.peak_24h} />
          </div>
        </section>
      </main>
      <footer><p>Dados de jogadores: Steam Web API oficial (Valve).</p></footer>
      <ChatBot />
    </>
  );
}
