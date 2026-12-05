import type { Metadata } from "next";
import { getPromotions } from "@/lib/steam";
import { PromoGrid } from "@/components/Sections";
import ChatBot from "@/components/ChatBot";

export const revalidate = 900;
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Promoções Steam — descontos em reais",
  description: "Promoções reais da Steam em reais, ordenadas pelo maior desconto, com links para comparar na Instant Gaming e na Nuuvem.",
  alternates: { canonical: "/promocoes", languages: { "pt-BR": "/promocoes" } },
};

export default async function PromocoesPage() {
  const { promos } = await getPromotions(50).catch(() => ({ promos: [], stale: true }));
  return (
    <>
      <header className="topbar">
        <a href="/" className="brand"><span className="logo-mark">GR</span> GameRank <span>Brasil</span></a>
        <nav aria-label="Seções"><a href="/">Início</a><a href="/ranking">Ranking</a><a href="/gratis">Grátis</a><a href="/noticias">Notícias</a></nav>
      </header>
      <main>
        <div className="hero">
          <h1>Promoções Steam</h1>
          <p>Descontos reais da Steam em reais, do maior para o menor. Os preços vêm da loja oficial e podem mudar — confira na Steam antes de comprar.</p>
        </div>
        <section><PromoGrid promos={promos} /></section>
      </main>
      <footer><p>Dados de jogadores: Steam Web API oficial (Valve). Preços em BRL.</p></footer>
      <ChatBot />
    </>
  );
}
