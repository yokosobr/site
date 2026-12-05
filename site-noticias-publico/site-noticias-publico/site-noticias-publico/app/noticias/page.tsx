import type { Metadata } from "next";
import { getNews } from "@/lib/news";
import { NewsGrid } from "@/components/Sections";
import ChatBot from "@/components/ChatBot";

export const revalidate = 900;
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Notícias de games — IGN Brasil e PC Gamer",
  description: "As últimas notícias de games da IGN Brasil e da PC Gamer, com link para a matéria original.",
  alternates: { canonical: "/noticias", languages: { "pt-BR": "/noticias" } },
};

export default async function NoticiasPage() {
  const { items } = await getNews(50).catch(() => ({ items: [], stale: true }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": items.slice(0, 10).map((n) => ({
      "@type": "NewsArticle",
      headline: n.title,
      url: n.link,
      datePublished: n.publishedAt,
      author: { "@type": "Organization", name: n.source },
      publisher: { "@type": "Organization", name: n.source },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="topbar">
        <a href="/" className="brand"><span className="logo-mark">GR</span> GameRank <span>Brasil</span></a>
        <nav aria-label="Seções"><a href="/">Início</a><a href="/ranking">Ranking</a><a href="/promocoes">Promoções</a><a href="/gratis">Grátis</a></nav>
      </header>
      <main>
        <div className="hero">
          <h1>Notícias de games</h1>
          <p>As últimas notícias da IGN Brasil e da PC Gamer. Mostramos o título e um resumo curto; a matéria completa está no site de origem.</p>
        </div>
        <section><NewsGrid news={items} hero /></section>
      </main>
      <footer><p>Notícias: IGN Brasil e PC Gamer, com link para a matéria original.</p></footer>
      <ChatBot />
    </>
  );
}
