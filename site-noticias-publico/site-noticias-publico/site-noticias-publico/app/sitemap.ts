import type { MetadataRoute } from "next";

// Troque SITE_URL pelo domínio final depois do deploy
// (Vercel → Project → Settings → Environment Variables → SITE_URL).
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://site-noticias-publico.vercel.app";
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: `${base}/ranking`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/promocoes`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/gratis`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/noticias`, lastModified: now, changeFrequency: "hourly", priority: 0.8 },
  ];
}
