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
  const top1 = games[0];
  const rise = (game.players.last_week_rank ?? null) !== null ? (game.players.last_week_rank as number) - game.rank : null;
  // Comparação com o nº 1: tudo com números reais do ranking ao vivo.
  const pctOfTop1 = top1 && top1.players.current > 0 ? Math.round((game.players.current / top1.players.current) * 100) : null;
  const peakPct = top1 && top1.players.peak_24h > 0 ? Math.round((game.players.peak_24h / top1.players.peak_24h) * 100) : null;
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
            <GameImage src={game.image} alt={game.name} loading="eager" headerUrl={game.headerUrl} />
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
        <section aria-label="Comparação com o número 1">
          <h2>⚔️ Comparação com o nº 1</h2>
          {top1 && game.appid !== top1.appid ? (
            <>
              <p className="section-intro">
                Como <strong>{game.name}</strong> está em relação a{" "}
                <a href={`/jogo/${top1.slug}`}>{top1.name}</a>, o jogo mais jogado
                agora — com os números ao vivo do ranking.
              </p>
              <div className="card compare-card">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th scope="col">Medida</th>
                      <th scope="col">{game.name}</th>
                      <th scope="col">🥇 {top1.name}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Posição</th>
                      <td className="num">#{game.rank}</td>
                      <td className="num">#1</td>
                    </tr>
                    <tr>
                      <th scope="row">Jogando agora</th>
                      <td className="num">{game.players.current.toLocaleString("pt-BR")}{pctOfTop1 !== null ? ` (${pctOfTop1}% do nº 1)` : ""}</td>
                      <td className="num">{top1.players.current.toLocaleString("pt-BR")}</td>
                    </tr>
                    <tr>
                      <th scope="row">Pico de hoje</th>
                      <td className="num">{game.players.peak_24h.toLocaleString("pt-BR")}{peakPct !== null ? ` (${peakPct}% do nº 1)` : ""}</td>
                      <td className="num">{top1.players.peak_24h.toLocaleString("pt-BR")}</td>
                    </tr>
                    <tr>
                      <th scope="row">Preço</th>
                      <td>{game.price?.formatted ?? "não informado"}</td>
                      <td>{top1.price?.formatted ?? "não informado"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="section-intro">
              🏆 Este é o jogo nº 1 da Steam agora — não há ninguém acima dele para comparar.
            </p>
          )}
        </section>
      </main>
      <footer><p>Dados de jogadores: Steam Web API oficial (Valve).</p></footer>
      <ChatBot />
    </>
  );
}
