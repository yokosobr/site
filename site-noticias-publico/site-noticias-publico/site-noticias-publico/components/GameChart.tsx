"use client";

import { useEffect, useState } from "react";
import type { HistoryPoint } from "@/lib/types";

// Gráfico grande do jogo, com abas 24h / 7d / 30d.
// Nunca inventamos histórico: só mostramos os pontos que o servidor
// coletou. 7d e 30d ficam vazios até o histórico permanente existir
// (ver README — Vercel KV).
export default function GameChart({ appid, name, peak }: { appid: number; name: string; peak: number }) {
  const [tab, setTab] = useState<"24h" | "7d" | "30d">("24h");
  const [points, setPoints] = useState<HistoryPoint[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/history?appid=${appid}`)
      .then((r) => r.json())
      .then((j) => {
        if (alive) {
          setPoints(Array.isArray(j?.data?.points) ? j.data.points : []);
          setLoaded(true);
        }
      })
      .catch(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [appid]);

  if (tab !== "24h") {
    return (
      <div>
        <Tabs tab={tab} setTab={setTab} />
        <p className="muted">
          Ainda não há histórico de {tab === "7d" ? "7 dias" : "30 dias"} salvo para {name}.
          O histórico começa a ser coletado a partir do deploy; até lá, só
          mostramos os números ao vivo e o pico de hoje — sem inventar dados.
        </p>
      </div>
    );
  }

  if (!loaded) return <p className="muted">Carregando gráfico…</p>;
  if (points.length < 2) {
    return (
      <div>
        <Tabs tab={tab} setTab={setTab} />
        <p className="muted">
          O gráfico de 24h de {name} aparece aqui depois de alguns minutos de
          coleta pelo servidor. Pico de hoje: <span className="num">{peak.toLocaleString("pt-BR")}</span> jogadores.
        </p>
      </div>
    );
  }

  const values = points.map((p) => p.players);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const W = 900;
  const H = 260;
  const path = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * W;
      const y = H - 12 - ((p.players - min) / span) * (H - 24);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div>
      <Tabs tab={tab} setTab={setTab} />
      <figure className="chart">
        <figcaption>
          {name} — últimas 24h · {points.length} pontos · pico no período:{" "}
          <span className="num">{max.toLocaleString("pt-BR")}</span>
        </figcaption>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label={`Gráfico de jogadores de ${name} nas últimas 24 horas`}>
          <path d={path} fill="none" stroke="#22d3ee" strokeWidth="2.5" />
        </svg>
      </figure>
    </div>
  );
}

function Tabs({ tab, setTab }: { tab: "24h" | "7d" | "30d"; setTab: (t: "24h" | "7d" | "30d") => void }) {
  return (
    <div className="tabs" role="group" aria-label="Período do gráfico">
      {(["24h", "7d", "30d"] as const).map((t) => (
        <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)} aria-pressed={tab === t}>
          {t}
        </button>
      ))}
    </div>
  );
}
