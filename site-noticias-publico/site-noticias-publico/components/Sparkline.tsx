"use client";

import { useEffect, useState } from "react";
import type { HistoryPoint } from "@/lib/types";

// Sparkline de 24h (Top 10). Nunca inventa histórico: sem pelo menos
// 2 pontos salvos, mostra uma barra atual × pico de hoje.
export default function Sparkline({ appid, current, peak }: { appid: number; current: number; peak: number }) {
  const [points, setPoints] = useState<HistoryPoint[]>([]);

  useEffect(() => {
    let alive = true;
    fetch(`/api/history?appid=${appid}`)
      .then((r) => r.json())
      .then((j) => {
        if (alive && Array.isArray(j?.data?.points)) setPoints(j.data.points);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [appid]);

  if (points.length < 2) {
    const pct = peak > 0 ? Math.max(4, Math.round((current / peak) * 100)) : 0;
    return (
      <span className="spark" title={`Agora: ${current.toLocaleString("pt-BR")} · Pico hoje: ${peak.toLocaleString("pt-BR")}`}>
        <svg width="90" height="28" viewBox="0 0 90 28" role="img" aria-label="Jogadores agora em relação ao pico de hoje">
          <rect x="0" y="20" width="90" height="6" rx="3" fill="rgba(255,255,255,0.12)" />
          <rect x="0" y="20" width={String((pct / 100) * 90)} height="6" rx="3" fill="#22d3ee" />
        </svg>
      </span>
    );
  }
  const values = points.map((p) => p.players);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const path = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * 90;
      const y = 26 - ((p.players - min) / span) * 22;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <span className="spark">
      <svg width="90" height="28" viewBox="0 0 90 28" role="img" aria-label="Gráfico de jogadores nas últimas 24 horas">
        <path d={path} fill="none" stroke="#22d3ee" strokeWidth="1.5" />
      </svg>
    </span>
  );
}
