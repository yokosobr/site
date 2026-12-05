import type { NewsItem, Promotion, RankedGame } from "@/lib/types";

export function storeLinks(name: string) {
  const q = encodeURIComponent(name);
  return {
    steam: `https://store.steampowered.com/search/?term=${q}`,
    instantGaming: `https://www.instant-gaming.com/pt/buscar/?query=${q}`,
    nuuvem: `https://www.nuuvem.com/br/search?q=${q}`,
  };
}

export function TrendingGrid({ games }: { games: RankedGame[] }) {
  if (games.length === 0) return <p className="muted">Sem dados de tendência no momento — recarregue a página.</p>;
  return (
    <div className="grid">
      {games.map((g) => {
        const movement = (g.players.last_week_rank ?? g.rank) - g.rank;
        return (
          <article key={g.appid} className="card game-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.image} alt={g.name} width={616} height={353} loading="lazy" />
            <div className="body">
              <h3>
                <a href={`/jogo/${g.slug}`}>{g.name}</a>
              </h3>
              <p className="muted">
                #{g.rank} no ranking ·{" "}
                {movement > 0 ? (
                  <span className="tag trending">▲ subiu {movement} {movement === 1 ? "posição" : "posições"}</span>
                ) : (
                  <span className="tag hot">🔥 em alta agora</span>
                )}
              </p>
              <p className="muted">
                <span className="num">{g.players.current.toLocaleString("pt-BR")}</span> jogando agora · pico{" "}
                <span className="num">{g.players.peak_24h.toLocaleString("pt-BR")}</span>
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function FeaturedGrid({ promos }: { promos: Promotion[] }) {
  if (promos.length === 0) return <p className="muted">Sem destaques carregados no momento — recarregue a página.</p>;
  return (
    <div className="grid">
      {promos.map((p) => (
        <article key={p.appid} className="card game-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.image} alt={p.name} width={616} height={353} loading="lazy" />
          <div className="body">
            <h3>
              <a href={p.url} target="_blank" rel="noreferrer">{p.name}</a>
            </h3>
            <p>
              {p.price.formatted ? (
                <>
                  {p.price.initial_cents !== null && p.price.discount_pct > 0 && (
                    <span className="old-price">
                      {(p.price.initial_cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </span>
                  )}
                  <span className="new-price">{p.price.formatted}</span>{" "}
                </>
              ) : (
                <span className="new-price">Ver na Steam</span>
              )}
              {p.price.discount_pct > 0 && <span className="tag">-{p.price.discount_pct}%</span>}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

export function PromoGrid({ promos }: { promos: Promotion[] }) {
  if (promos.length === 0) return <p className="muted">Sem promoções carregadas no momento — recarregue a página.</p>;
  return (
    <div className="grid">
      {promos.map((p) => {
        const links = storeLinks(p.name);
        return (
          <article key={p.appid} className="card game-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt={p.name} width={616} height={353} loading="lazy" />
            <div className="body">
              <h3>
                <a href={p.url} target="_blank" rel="noreferrer">{p.name}</a>
              </h3>
              <p>
                {p.price.initial_cents !== null && p.price.formatted && (
                  <span className="old-price">
                    {(p.price.initial_cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </span>
                )}
                <span className="new-price">{p.price.formatted ?? "Ver na Steam"}</span>{" "}
                <span className="tag">-{p.price.discount_pct}%</span>
              </p>
              <p className="store-links">
                <a href={p.url} target="_blank" rel="noreferrer">Steam</a>
                <a href={links.instantGaming} target="_blank" rel="noreferrer">Instant Gaming</a>
                <a href={links.nuuvem} target="_blank" rel="noreferrer">Nuuvem</a>
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function FreeGrid({ games, emptyText }: { games: RankedGame[]; emptyText: string }) {
  if (games.length === 0) return <p className="muted">{emptyText}</p>;
  return (
    <div className="grid">
      {games.map((g) => (
        <article key={g.appid} className="card game-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={g.image} alt={g.name} width={616} height={353} loading="lazy" />
          <div className="body">
            <h3>
              <a href={`/jogo/${g.slug}`}>{g.name}</a>
            </h3>
            <p className="muted">
              #{g.rank} no ranking · <span className="num">{g.players.current.toLocaleString("pt-BR")}</span> jogando agora · Grátis
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

export function NewsGrid({ news, hero = false }: { news: NewsItem[]; hero?: boolean }) {
  if (news.length === 0) return <p className="muted">Notícias indisponíveis no momento — recarregue a página.</p>;
  const [first, ...rest] = news;
  return (
    <div>
      {hero && first && (
        <a className="news-item news-hero" href={first.link} target="_blank" rel="noreferrer" style={{ marginBottom: "0.9rem" }}>
          <h3>{first.title}</h3>
          <small>
            {first.source}
            {first.publishedAt ? ` · ${new Date(first.publishedAt).toLocaleDateString("pt-BR")}` : ""}
          </small>
          {first.summary && <p className="muted">{first.summary}</p>}
        </a>
      )}
      <div className={hero ? "news-grid" : "news-list"}>
        {(hero ? rest : news).map((n) => (
          <a key={n.link} className="news-item" href={n.link} target="_blank" rel="noreferrer">
            <h3>{n.title}</h3>
            <small>
              {n.source}
              {n.publishedAt ? ` · ${new Date(n.publishedAt).toLocaleDateString("pt-BR")}` : ""}
            </small>
            {n.summary && <p className="muted">{n.summary}</p>}
          </a>
        ))}
      </div>
    </div>
  );
}
