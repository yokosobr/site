"use client";

import GameImage from "./GameImage";
import { EmptyState } from "./Skeletons";
import { useEffect, useMemo, useState } from "react";
import type { RankedGame } from "@/lib/types";
import Sparkline from "./Sparkline";

export type Filter = "todos" | "gratis" | "promocoes" | "em-alta";
export type Sort = "agora" | "pico" | "subida";

// Ranking Top 25 — tabela no desktop, cartões no celular.
// Busca por nome + filtros + ordenação, sobre o ranking ao vivo.
// Atualiza a cada 60 s via /api/ranking.
export default function GameSearch({ games, updatedAt }: { games: RankedGame[]; updatedAt: string }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("todos");
  const [sort, setSort] = useState<Sort>("agora");
  const [live, setLive] = useState<RankedGame[]>(games);
  const [updated, setUpdated] = useState(updatedAt);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const id = setInterval(async () => {
      setRefreshing(true);
      try {
        const res = await fetch("/api/ranking?limit=100");
        const json = await res.json();
        if (Array.isArray(json.data)) {
          setLive(json.data);
          setUpdated(json.updated_at);
        }
      } catch {
        /* mantém os dados atuais */
      } finally {
        setRefreshing(false);
      }
    }, 60000);
    return () => clearInterval(id);
  }, []);

  const shown = useMemo(() => {
    let list = live.filter((g) => {
      if (q && !g.name.toLowerCase().includes(q.toLowerCase())) return false;
      if (filter === "gratis" && !g.is_free) return false;
      if (filter === "promocoes" && (g.price?.discount_pct ?? 0) <= 0) return false;
      if (filter === "em-alta" && g.rank > 25) return false;
      return true;
    });
    if (sort === "pico") list = [...list].sort((a, b) => b.players.peak_24h - a.players.peak_24h);
    if (sort === "subida") {
      list = [...list].sort((a, b) => {
        const da = (a.players.last_week_rank ?? 999) - a.rank;
        const db = (b.players.last_week_rank ?? 999) - b.rank;
        return db - da;
      });
    }
    return filter === "todos" && !q && sort === "agora" ? list.slice(0, 25) : list;
  }, [live, q, filter, sort]);

  return (
    <div>
      <div className="search-sticky">
        <div className="search-row">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar jogo no ranking… ex.: Counter-Strike"
            aria-label="Buscar jogo"
            inputMode="search"
          />
          <div className="filters" role="group" aria-label="Filtros">
            {(
              [
                ["todos", "Todos"],
                ["gratis", "Grátis"],
                ["promocoes", "Em promoção"],
                ["em-alta", "Em alta"],
              ] as [Filter, string][]
            ).map(([value, label]) => (
              <button key={value} className={filter === value ? "active" : ""} onClick={() => setFilter(value)} aria-pressed={filter === value}>
                {label}
              </button>
            ))}
          </div>
          <div className="sort-row" role="group" aria-label="Ordenar por">
            <span className="muted">Ordenar:</span>
            {(
              [
                ["agora", "Agora"],
                ["pico", "Pico hoje"],
                ["subida", "Subida"],
              ] as [Sort, string][]
            ).map(([value, label]) => (
              <button key={value} className={`chip ${sort === value ? "active" : ""}`} onClick={() => setSort(value)} aria-pressed={sort === value}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="muted">
        {shown.length} jogo(s) · atualizado em {new Date(updated).toLocaleTimeString("pt-BR")} · ranking atualiza a cada 1 minuto.
        {refreshing && <span className="refreshing"> · atualizando…</span>}
      </p>
      {live.length === 0 ? (
        <EmptyState icon="🏆" title="Ranking indisponível agora" text="A Steam não devolveu o ranking desta vez. Recarregue a página em alguns segundos." />
      ) : (
      <ol className="ranking">
        {shown.map((g) => (
          <li key={g.appid} className={g.rank === 1 ? "top1" : ""}>
            <span className="rank num">#{g.rank}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <GameImage src={g.image} alt={g.name} width={92} height={43} headerUrl={g.headerUrl} />
            <span className="game-name">
              <a href={`/jogo/${g.slug}`}>{g.name}</a>
              {(g.price?.discount_pct ?? 0) > 0 && <em className="tag">-{g.price?.discount_pct}%</em>}
              {g.is_free && <em className="tag free">Grátis</em>}
              {g.rank === 1 && <em className="tag gold">#1</em>}
            </span>
            {g.rank <= 10 && <Sparkline appid={g.appid} current={g.players.current} peak={g.players.peak_24h} />}
            <span className="players num">{g.players.current.toLocaleString("pt-BR")} jogando</span>
            <span className="peak num">pico {g.players.peak_24h.toLocaleString("pt-BR")}</span>
            <span className="price">{g.price?.formatted ?? ""}</span>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="muted">Nenhum jogo encontrado com esse filtro — tente outra busca ou limpe os filtros.</li>
        )}
      </ol>
      )}
    </div>
  );
}
