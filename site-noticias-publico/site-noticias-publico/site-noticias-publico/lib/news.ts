/**
 * News from IGN Brasil and PC Gamer, read from their public RSS feeds
 * (headlines + links only — full text stays on the source site).
 *
 * Feed URLs (verify if a source redesigns its site — see README):
 *  - IGN Brasil: https://br.ign.com/feed.xml
 *    (fallback: https://www.ign.com/rss/articles/feed)
 *  - PC Gamer:  https://www.pcgamer.com/rss/
 *    (fallback: https://www.pcgamer.com/feeds.xml)
 */
import { cacheGet, cacheSet, ttlSeconds } from "./cache";
import type { NewsItem } from "./types";

const FEEDS: { source: NewsItem["source"]; urls: string[] }[] = [
  { source: "IGN Brasil", urls: ["https://br.ign.com/feed.xml", "https://www.ign.com/rss/articles/feed"] },
  { source: "PC Gamer", urls: ["https://www.pcgamer.com/rss/", "https://www.pcgamer.com/feeds.xml"] },
];

function pick(xml: string, tag: string): string {
  const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"));
  if (!m) return "";
  return m[1]
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function parseFeed(xml: string, source: NewsItem["source"]): NewsItem[] {
  const items: NewsItem[] = [];
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
  for (const block of blocks) {
    const title = pick(block, "title");
    const link = pick(block, "link");
    if (!title || !link) continue;
    items.push({
      title,
      link,
      source,
      publishedAt: pick(block, "pubDate") || pick(block, "dc:date") || null,
      summary: pick(block, "description").slice(0, 220),
    });
  }
  return items;
}

export async function getNews(limit = 24, sourceFilter?: string): Promise<{ items: NewsItem[]; stale: boolean }> {
  const ttl = 900_000; // news cache 15 min
  const cached = cacheGet<NewsItem[]>("news", ttl);
  if (cached && !cached.stale) return { items: filterNews(cached.value, sourceFilter).slice(0, limit), stale: false };

  const all: NewsItem[] = [];
  for (const feed of FEEDS) {
    for (const url of feed.urls) {
      try {
        const res = await fetch(url, {
          headers: { "User-Agent": "site-noticias-publico/1.0" },
          signal: AbortSignal.timeout(8000),
          next: { revalidate: 180 },
        });
        if (!res.ok) continue;
        const xml = await res.text();
        const parsed = parseFeed(xml, feed.source);
        if (parsed.length > 0) {
          all.push(...parsed);
          break; // first working feed per source wins
        }
      } catch {
        continue;
      }
    }
  }

  // Newest first; interleave the two sources so neither dominates the top.
  all.sort((a, b) => {
    const ta = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const tb = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return tb - ta;
  });
  const out = all.slice(0, 100);
  if (out.length > 0) cacheSet("news", out);
  else if (cached) return { items: filterNews(cached.value, sourceFilter).slice(0, limit), stale: true };
  return { items: filterNews(out, sourceFilter).slice(0, limit), stale: false };
}

function filterNews(items: NewsItem[], sourceFilter?: string): NewsItem[] {
  if (!sourceFilter) return items;
  const want = sourceFilter === "ign-brasil" ? "IGN Brasil" : sourceFilter === "pc-gamer" ? "PC Gamer" : null;
  if (!want) return items;
  return items.filter((n) => n.source === want);
}
