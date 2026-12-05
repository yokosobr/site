import type { Metadata } from "next";
import { getFeatured, getFreeGames, getPromotions, getRanking, getTrending } from "@/lib/steam";
import { getNews } from "@/lib/news";
import GameSearch from "@/components/GameSearch";
import PlayerChart from "@/components/PlayerChart";
import GameImage from "@/components/GameImage";
import ChatBot from "@/components/ChatBot";
import LiveStrip from "@/components/LiveStrip";
import { FeaturedGrid, FreeGrid, NewsGrid, PromoGrid, TrendingGrid } from "@/components/Sections";

// Home — mesmo layout e seções da versão privada v3, em versão premium:
// Hero #1, faixa AO VIVO, ranking com busca/filtros/ordenação, promoções,
// grátis, notícias, bot inline + flutuante, API pública.
export const revalidate = 60;
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "GameRank Brasil — Jogos mais jogados na Steam",
  description:
    "Ranking ao vivo dos 100 jogos mais jogados na Steam, com jogadores agora, pico de hoje e preço em reais; notícias de IGN Brasil e PC Gamer, promoções em reais e jogos grátis. Dados da API oficial da Steam, atualizados a cada minuto.",
};

const SITE_URL = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://site-noticias-publico.vercel.app";

export default async function Home() {
  const updatedAt = new Date().toISOString();
  const [{ games: top25 }, { promos }, freeForever, { items: news }, trending, { featured }] = await Promise.all([
    getRanking(25).catch(() => ({ games: [], stale: true })),
    getPromotions(10).catch(() => ({ promos: [], stale: true })),
    getFreeGames(18).catch(() => []),
    getNews(24).catch(() => ({ items: [], stale: true })),
    getTrending(8).catch(() => []),
    getFeatured(8).catch(() => ({ featured: [], stale: true })),
  ]);
  const top100 = await getRanking(100).catch(() => ({ games: [], stale: true }));
  const freeTrending = freeForever.filter((g) => top100.games.slice(0, 25).some((t) => t.appid === g.appid));
  const top1 = top25[0];
  const totalPlayers = top25.reduce((sum, g) => sum + g.players.current, 0);

  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Top 25 jogos mais jogados na Steam",
    itemListElement: top25.map((g, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: g.name,
      url: `${SITE_URL}/jogo/${g.slug}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />
      <header className="topbar">
        <a href="/" className="brand"><span className="logo-mark">GR</span> GameRank <span>Brasil</span></a>
        <nav aria-label="Seções">
          <a href="/ranking">Ranking</a>
          <a href="/promocoes">Promoções</a>
          <a href="/gratis">Grátis</a>
          <a href="/noticias">Notícias</a>
          <a href="#api">API</a>
        </nav>
        <span className="stores">
          <a href="https://www.instant-gaming.com/" target="_blank" rel="noreferrer">Instant Gaming</a>
          <a href="https://www.nuuvem.com/" target="_blank" rel="noreferrer">Nuuvem</a>
        </span>
      </header>

      <main>
        <div className="hero">
          <h1>Os jogos mais jogados na Steam, agora</h1>
          <p>
            Ranking ao vivo da API oficial da Steam, notícias de IGN Brasil e
            PC Gamer, promoções em reais e jogos grátis — atualizado a cada minuto.
          </p>
          <LiveStrip total={totalPlayers} updatedAt={updatedAt} />
        </div>

        {top1 && (
          <section aria-label="Jogo número 1">
            <div className="card hero-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <GameImage src={top1.image} alt={top1.name} loading="eager" headerUrl={top1.headerUrl} />
              <div>
                <span className="rank1">🥇 Nº 1 agora</span>
                <h2><a href={`/jogo/${top1.slug}`}>{top1.name}</a></h2>
                <p>
                  <span className="big-num num">{top1.players.current.toLocaleString("pt-BR")}</span> jogando agora
                  {" · "}pico de <span className="num">{top1.players.peak_24h.toLocaleString("pt-BR")}</span> hoje
                </p>
                <p className="muted">Preço: {top1.price?.formatted ?? "não informado"}</p>
                <PlayerChart appid={top1.appid} name={top1.name} />
              </div>
            </div>
          </section>
        )}

        <section id="ranking" aria-label="Ranking Steam">
          <h2>🏆 Top 25 mais jogados na Steam</h2>
          <p className="section-intro">
            Os 25 jogos com mais jogadores online na Steam neste momento, com
            jogadores agora, pico de hoje e preço em reais. Toque num jogo para
            ver o gráfico dele.
          </p>
          <GameSearch games={top25} updatedAt={updatedAt} />
          <p><a href="/ranking">Ver o ranking completo (Top 100) →</a></p>
        </section>

        <section id="em-alta" aria-label="Em alta">
          <h2>📈 Em alta — quem mais subiu</h2>
          <p className="section-intro">
            Os jogos que mais subiram no ranking da Steam em relação à semana
            passada — e os que estão mais quentes agora, perto do pico de hoje.
            Dados reais da API oficial da Steam.
          </p>
          <TrendingGrid games={trending} />
        </section>

        <section id="promocoes" aria-label="Promoções">
          <h2>💸 Promoções</h2>
          <p className="section-intro">
            Descontos reais da Steam em reais, ordenados pelo maior desconto.
            Compare também na Instant Gaming e na Nuuvem antes de comprar.
          </p>
          <PromoGrid promos={promos} />
          <p><a href="/promocoes">Ver todas as promoções →</a></p>
        </section>

        <section id="destaques" aria-label="Lançamentos e em destaque">
          <h2>🆕 Lançamentos e em destaque</h2>
          <p className="section-intro">
            Lançamentos recentes e os mais vendidos na Steam agora, direto da
            loja oficial — com preço em reais e desconto quando houver.
          </p>
          <FeaturedGrid promos={featured} />
        </section>

        <section id="gratis" aria-label="Jogos grátis">
          <h2>🆓 Grátis para sempre</h2>
          <p className="section-intro">
            Jogos gratuitos de verdade na Steam — o preço é “Grátis”, sem
            período de teste e sem pegadinha.
          </p>
          <FreeGrid games={freeForever} emptyText="Nenhum jogo grátis no ranking neste momento." />

          <h2 style={{ marginTop: "1.5rem" }}>🔥 Grátis em alta</h2>
          <p className="section-intro">Jogos grátis que estão no Top 25 agora.</p>
          <FreeGrid games={freeTrending} emptyText="Nenhum jogo grátis no Top 25 neste momento." />
          <p><a href="/gratis">Ver todos os jogos grátis →</a></p>
        </section>

        <section id="noticias" aria-label="Notícias">
          <h2>📰 Notícias</h2>
          <p className="section-intro">
            As últimas notícias de games da IGN Brasil e da PC Gamer. O título
            e o resumo são nossos; a matéria completa está no site de origem.
          </p>
          <NewsGrid news={news} hero />
          <p><a href="/noticias">Ver todas as notícias →</a></p>
        </section>

        <section id="bot" aria-label="Pergunte ao bot">
          <h2>🤖 Pergunte ao bot</h2>
          <p className="section-intro">
            Pergunte em português sobre o ranking, promoções, jogos grátis e
            notícias. O bot responde só com os dados reais desta página.
          </p>
          <ChatBot inline />
        </section>

        <section id="api" aria-label="API pública">
          <h2>🔌 API pública (JSON)</h2>
          <div className="card">
            <p>Dados abertos, sem chave, com cache de 60 segundos:</p>
            <ul>
              <li><code>/api/ranking?limit=25&amp;sort=current|peak</code> — top 100 mais jogados</li>
              <li><code>/api/promotions?limit=10&amp;min_discount=50</code> — promoções em BRL</li>
              <li><code>/api/news?limit=20&amp;source=ign-brasil|pc-gamer</code> — notícias</li>
              <li><code>/api/free?limit=18&amp;mode=forever|trending</code> — jogos grátis</li>
              <li><code>/api/search?q=cs2</code> — busca · <code>/api/history?appid=730</code> — histórico de jogadores</li>
            </ul>
            <p className="muted">Exemplo: <code>curl https://site-noticias-publico.vercel.app/api/ranking?limit=5</code></p>
          </div>
        </section>
      </main>

      <footer>
        <p>
          <strong>GameRank Brasil</strong> — ranking ao vivo, promoções,
          jogos grátis e notícias de games. Dados de jogadores: Steam Web API
          oficial (Valve). Notícias: IGN Brasil e PC Gamer, com link para a
          matéria original. Preços em BRL.
        </p>
        <p>
          <a href="/sitemap.xml">Mapa do site</a> · <a href="/ranking">Ranking</a> ·{" "}
          <a href="/promocoes">Promoções</a> · <a href="/gratis">Grátis</a> ·{" "}
          <a href="/noticias">Notícias</a> · <a href="/api/ranking">API pública</a>
        </p>
      </footer>
      <ChatBot />
    </>
  );
}
