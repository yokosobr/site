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

const SITE_URL = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://site-de-noticias.example.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Site de Notícias — Jogos mais jogados na Steam",
    template: "%s | Site de Notícias",
  },
  description:
    "Ranking ao vivo dos jogos mais jogados na Steam, notícias de IGN Brasil e PC Gamer, promoções em reais e jogos grátis. Dados da API oficial da Steam, atualizados a cada minuto.",
  keywords: ["Steam", "jogos mais jogados", "ranking Steam", "promoções Steam", "jogos grátis", "notícias de games", "IGN Brasil", "PC Gamer"],
  authors: [{ name: "Site de Notícias" }],
  alternates: {
    canonical: "/",
    languages: { "pt-BR": "/" },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    title: "Site de Notícias — Jogos mais jogados na Steam",
    description: "Ranking ao vivo da Steam, promoções em reais, jogos grátis e notícias de games.",
    siteName: "Site de Notícias",
    images: [
      {
        url: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/730/capsule_616x353.jpg",
        width: 460,
        height: 215,
        alt: "Counter-Strike 2 — jogo mais jogado na Steam",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Site de Notícias — Jogos mais jogados na Steam",
    description: "Ranking ao vivo da Steam, promoções em reais, jogos grátis e notícias de games.",
    images: ["https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/730/capsule_616x353.jpg"],
  },
  robots: { index: true, follow: true },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Site de Notícias",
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
