"use client";

import { useEffect, useState } from "react";

// Faixa AO VIVO: total de jogadores do Top 25 + última atualização +
// contagem regressiva para a próxima atualização (60 s).
export default function LiveStrip({ total, updatedAt }: { total: number; updatedAt: string }) {
  const [ago, setAgo] = useState(0);
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    const tick = () => {
      const s = Math.max(0, Math.floor((Date.now() - new Date(updatedAt).getTime()) / 1000));
      setAgo(s);
      setCountdown(Math.max(0, 60 - (s % 60)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [updatedAt]);

  return (
    <div className="live-strip" role="status">
      <span className="badge-live">● Ao vivo</span>
      <span>
        <span className="num">{total.toLocaleString("pt-BR")}</span> jogadores no Top 25 agora
      </span>
      <span className="muted">atualizado há {ago}s · próxima atualização em {countdown}s</span>
    </div>
  );
}
