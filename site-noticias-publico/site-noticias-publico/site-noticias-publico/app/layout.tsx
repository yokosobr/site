import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

// Tipografia nível iPhone: Inter (corpo) + Sora (títulos), servidas pelo
// next/font — as fontes são baixadas no build e hospedadas junto com o
// site, sem CDN externo em tempo de execução.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});
const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
  weight: ["600", "700", "800"],
});

const SITE_URL = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://site-noticias-publico.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GameRank Brasil — Jogos mais jogados na Steam",
    template: "%s | GameRank Brasil",
  },
  description:
    "Ranking ao vivo dos jogos mais jogados na Steam, notícias de IGN Brasil e PC Gamer, promoções em reais e jogos grátis. Dados da API oficial da Steam, atualizados a cada minuto.",
  keywords: ["Steam", "jogos mais jogados", "ranking Steam", "promoções Steam", "jogos grátis", "notícias de games", "IGN Brasil", "PC Gamer"],
  authors: [{ name: "GameRank Brasil" }],
  alternates: {
    canonical: "/",
    languages: { "pt-BR": "/" },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    title: "GameRank Brasil — Jogos mais jogados na Steam",
    description: "Ranking ao vivo da Steam, promoções em reais, jogos grátis e notícias de games.",
    siteName: "GameRank Brasil",
    images: [
      {
        url: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/730/capsule_616x353.jpg",
        width: 616,
        height: 353,
        alt: "Counter-Strike 2 — jogo mais jogado na Steam",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GameRank Brasil — Jogos mais jogados na Steam",
    description: "Ranking ao vivo da Steam, promoções em reais, jogos grátis e notícias de games.",
    images: ["https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/730/capsule_616x353.jpg"],
  },
  robots: { index: true, follow: true },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "GameRank Brasil",
  inLanguage: "pt-BR",
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/ranking?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${sora.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
