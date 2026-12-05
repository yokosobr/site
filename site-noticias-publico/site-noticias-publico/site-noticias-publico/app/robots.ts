import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://site-noticias-publico.vercel.app";
  return {
    rules: [
      { userAgent: "*", allow: ["/", "/ranking", "/promocoes", "/gratis", "/noticias"], disallow: ["/api/"] },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
