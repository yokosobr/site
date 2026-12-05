"use client";

import { useEffect, useState } from "react";
import type { HistoryPoint } from "@/lib/types";

// Gráfico de jogadores ao vivo (SVG, sem dependências): busca o histórico
// de curto prazo em /api/history e atualiza a cada 5 minutos.
export default function PlayerChart({ appid, name }: { appid: number; name: string }) {
  const [points, setPoints] = useState<HistoryPoint[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const res = await fetch(`/api/history?appid=${appid}`);
        const json = await res.json();
        if (alive && Array.isArray(json?.data?.points)) setPoints(json.data.points);
      } catch {
        if (alive) setError(true);
      }
    }
    load();
    const id = setInterval(load, 5 * 60 * 1000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [appid]);

  if (error) return <p className="muted">Gráfico indisponível no momento.</p>;
  if (points.length < 2) {
    return (
      <p className="muted">
        O gráfico de {name} aparece aqui depois de alguns minutos de coleta
        (o histórico é de curto prazo; para 30/90 dias, ver o README).
      </p>
    );
  }

  const values = points.map((p) => p.players);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const W = 600;
  const H = 120;
  const path = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * W;
      const y = H - 8 - ((p.players - min) / span) * (H - 16);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <figure className="chart">
      <figcaption>
        {name} — jogadores ao vivo · {points.length} pontos · pico no período:{" "}
        {max.toLocaleString("pt-BR")}
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label={`Gráfico de jogadores de ${name}`}>
        <path d={path} fill="none" stroke="#4da3ff" strokeWidth="2" />
      </svg>
    </figure>
  );
}
