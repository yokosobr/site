"use client";

import { useState } from "react";

type Msg = { from: "user" | "bot"; text: string };

const SUGGESTIONS = ["Top 3 agora", "Tem promoção?", "Jogos grátis em alta", "Últimas notícias"];

// O bot responde só com dados reais do próprio site (ranking, promoções,
// grátis e notícias), buscados nas APIs públicas do projeto. Nunca inventa
// números: se a API não trouxer o jogo, ele diz que não achou.
// `inline` = versão embutida na página; sem ele, é o botão flutuante.
export default function ChatBot({ inline = false }: { inline?: boolean }) {
  const [open, setOpen] = useState(inline);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      from: "bot",
      text: "Olá! Pergunte sobre o ranking, promoções, jogos grátis ou notícias. Ex.: “quantos jogadores tem o CS2?”",
    },
  ]);
  const [busy, setBusy] = useState(false);

  async function ask(question?: string) {
    const q = (question ?? input).trim();
    if (!q || busy) return;
    setInput("");
    setMsgs((m) => [...m, { from: "user", text: q }]);
    setBusy(true);
    try {
      const lower = q.toLowerCase();
      const [ranking, promos, free, news] = await Promise.all([
        fetch("/api/ranking?limit=100").then((r) => r.json()),
        fetch("/api/promotions?limit=10").then((r) => r.json()),
        fetch("/api/free?mode=trending&limit=18").then((r) => r.json()),
        fetch("/api/news?limit=24").then((r) => r.json()),
      ]);
      const games: any[] = ranking.data ?? [];
      const clean = lower.replace(/quantos jogadores tem|jogadores|quantos|tem| do| da| de| o | a | no | na | ?/g, "").trim();
      const found =
        (clean ? games.find((g) => g.name.toLowerCase().includes(clean)) : null) ??
        games.find((g) => lower.includes(g.name.toLowerCase())) ??
        null;

      let answer = "";
      if (lower.includes("promo")) {
        const list = (promos.data ?? []).slice(0, 5);
        answer = list.length
          ? "Promoções agora na Steam:\n" + list.map((p: any) => `• ${p.name} — ${p.price?.formatted ?? "?"} (-${p.price?.discount_pct}%)`).join("\n")
          : "Não encontrei promoções no momento — tente recarregar a página.";
      } else if (lower.includes("grátis") || lower.includes("gratis") || lower.includes("free")) {
        const list = (free.data ?? []).slice(0, 5);
        answer = list.length
          ? "Jogos grátis em alta:\n" + list.map((g: any) => `• ${g.name} — ${g.players.current.toLocaleString("pt-BR")} jogadores agora`).join("\n")
          : "Não encontrei jogos grátis no ranking agora.";
      } else if (lower.includes("notícia") || lower.includes("noticia") || lower.includes("news")) {
        const list = (news.data ?? []).slice(0, 3);
        answer = list.length
          ? "Últimas notícias:\n" + list.map((n: any) => `• ${n.title} (${n.source})`).join("\n")
          : "Não consegui carregar as notícias agora.";
      } else if (found) {
        answer = `${found.name} está em #${found.rank} no ranking, com ${found.players.current.toLocaleString("pt-BR")} jogadores agora e pico de ${found.players.peak_24h.toLocaleString("pt-BR")} hoje. Preço: ${found.price?.formatted ?? "não informado"}.`;
      } else if (lower.includes("ranking") || lower.includes("mais jogado") || lower.includes("top")) {
        const top = games.slice(0, 3);
        answer = "Top 3 agora:\n" + top.map((g: any) => `#${g.rank} ${g.name} — ${g.players.current.toLocaleString("pt-BR")} jogadores`).join("\n");
      } else {
        answer = "Posso responder sobre o ranking (“top 3”), um jogo (“quantos jogadores tem o CS2?”), promoções, jogos grátis e notícias. O que você quer saber?";
      }
      setMsgs((m) => [...m, { from: "bot", text: answer }]);
    } catch {
      setMsgs((m) => [...m, { from: "bot", text: "Não consegui buscar os dados agora — verifique a conexão e tente de novo." }]);
    } finally {
      setBusy(false);
    }
  }

  if (!open && !inline) {
    return (
      <button className="chatbot-fab" onClick={() => setOpen(true)} aria-label="Abrir o bot">
        Pergunte ao bot
      </button>
    );
  }

  return (
    <div className={`chatbot-panel ${inline ? "inline" : ""}`}>
      <div className="chatbot-head">
        <strong>Pergunte ao bot</strong>
        {!inline && (
          <button onClick={() => setOpen(false)} aria-label="Fechar">✕</button>
        )}
      </div>
      <div className="chatbot-msgs">
        {msgs.map((m, i) => (
          <p key={i} className={m.from === "bot" ? "msg-bot" : "msg-user"} style={{ whiteSpace: "pre-line" }}>
            {m.text}
          </p>
        ))}
        {busy && <p className="msg-bot">Buscando dados reais…</p>}
      </div>
      <div className="suggestions" style={{ padding: "0 0.7rem" }}>
        {SUGGESTIONS.map((s) => (
          <button key={s} className="chip" onClick={() => ask(s)} disabled={busy}>
            {s}
          </button>
        ))}
      </div>
      <div className="chatbot-input">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()}
          placeholder="Ex.: quantos jogadores tem o CS2?"
          aria-label="Pergunta para o bot"
        />
        <button onClick={() => ask()} disabled={busy}>Enviar</button>
      </div>
    </div>
  );
}
