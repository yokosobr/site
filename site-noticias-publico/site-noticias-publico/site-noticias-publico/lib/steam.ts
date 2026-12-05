/**
 * All Steam data comes from OFFICIAL Valve endpoints only.
 * No SteamDB scraping — SteamDB blocks automated reading with Cloudflare,
 * and the same data is available from Steam itself:
 *
 *  - ISteamChartsService/GetMostPlayedGames/v1/ (keyless, top 100)
 *      rank, appid, peak_in_game, last_week_rank
 *  - ISteamChartsService/GetGamesByConcurrentPlayers/v1/ (keyless)
 *      rank, appid, concurrent_in_game, peak_in_game — live counts, 1 call
 *  - ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=N (keyless)
 *      player_count — only as a fallback for games missing from the live list
 *  - store.steampowered.com/api/appdetails (cc=br, l=brazilian,
 *      filters=basic,price_overview) — name, is_free, price_overview
 *      (initial/final in cents, discount_percent, formatted BRL).
 *      PROVEN BEHAVIOUR (tested 2026-12-05 from this network):
 *        * multiple appids + filters=basic,price_overview → HTTP 400
 *        * multiple appids + filters=price_overview → 200 but data: []
 *        * single appid + filters=basic,price_overview → 200, full data
 *      So hydration is single-appid, in parallel groups of 8, with retry.
 *      ISteamApps/GetAppList/v2 was also tested and returns 404 from here,
 *      so it is NOT used as a name source.
 *  - store.steampowered.com/api/featuredcategories?cc=br — specials
 *      (promoções em destaque), top_sellers, new_releases.
 *
 * A Steam Web API key (STEAM_API_KEY, server-side env only) is optional:
 * most calls above work without a key. Get one free at
 * https://steamcommunity.com/dev/apikey (needs a non-limited account,
 * Steam Guard, a domain, and accepting the terms; 32 chars).
 *
 * Polling (server-side only, never per visitor): charts every 5 min via
 * the Vercel cron in vercel.json, live Top 25 every 1–2 min, appdetails
 * every 30 min for prices / daily for names (cached in-memory here),
 * featuredcategories every 15 min. On 429: exponential backoff
 * 1s→2s→4s, then serve stale. On 403: stop that endpoint for 10 min.
 */
import { cacheGet, cacheGetFresh, cacheGetStale, cacheSet } from "./cache";
import { recordHistory } from "./history";
import type { Promotion, RankedGame } from "./types";

const WEB_API = "https://api.steampowered.com";
const STORE_API = "https://store.steampowered.com/api";
const KEY = process.env.STEAM_API_KEY || "";
const keyParam = KEY ? `&key=${encodeURIComponent(KEY)}` : "";

// 403 circuit-breaker: host -> timestamp until which we stop calling it.
const blockedUntil = new Map<string, number>();

export function slugify(name: string, appid: number): string {
  const slug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || `app-${appid}`;
}

async function fetchJson<T>(url: string, timeoutMs = 10000): Promise<T | null> {
  const host = new URL(url).host;
  if ((blockedUntil.get(host) ?? 0) > Date.now()) return null;
  let delay = 1000;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "gamerank-brasil/1.0" },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.status === 403) {
        blockedUntil.set(host, Date.now() + 10 * 60 * 1000);
        return null;
      }
      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, delay));
        delay *= 2;
        continue;
      }
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    }
  }
  return null;
}

export function capsuleImage(appid: number): string {
  // capsule_460x215.jpg returns 404 for many apps (verified 2026-12-05); 616x353 works.
  return `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/capsule_616x353.jpg`;
}

export function storeUrl(appid: number): string {
  return `https://store.steampowered.com/app/${appid}/`;
}

interface ChartRank {
  rank: number;
  appid: number;
  last_week_rank: number;
  peak_in_game: number;
}

interface AppDetailsEntry {
  success: boolean;
  data?: {
    name?: string;
    is_free?: boolean;
    // Hashed store image, e.g. .../apps/<appid>/<hash>/header.jpg?t=...
    // This is the ONLY image that exists for some games (verified 2026-12-05:
    // capsule_616x353.jpg, header.jpg and capsule_231x87.jpg all 404 for
    // 007 First Light, Resident Evil Requiem, PRAGMATA, Dirt Town, ROB RUN,
    // Phantom Blade Zero, AION 2 — but their header_image returns 200).
    header_image?: string;
    price_overview?: {
      currency?: string;
      initial?: number;
      final?: number;
      discount_percent?: number;
      initial_formatted?: string;
      final_formatted?: string;
    };
  };
}

async function getAppDetails(appids: number[]): Promise<Map<number, AppDetailsEntry>> {
  const out = new Map<number, AppDetailsEntry>();
  // Single-appid calls only (see header note): batch + basic filter = 400.
  async function fetchOne(appid: number): Promise<void> {
    for (let attempt = 0; attempt < 2; attempt++) {
      const url =
        `${STORE_API}/appdetails?appids=${appid}` +
        `&cc=br&l=brazilian&filters=basic,price_overview`;
      const body = await fetchJson<Record<string, AppDetailsEntry>>(url, 10000);
      const entry = body?.[String(appid)];
      if (entry?.success && entry.data?.name) {
        out.set(appid, entry);
        return;
      }
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  for (let i = 0; i < appids.length; i += 8) {
    await Promise.all(appids.slice(i, i + 8).map(fetchOne));
  }
  return out;
}

async function getLiveCounts(appids: number[]): Promise<Map<number, number>> {
  const out = new Map<number, number>();
  const body = await fetchJson<{
    response?: { ranks?: { appid: number; concurrent_in_game: number }[] };
  }>(`${WEB_API}/ISteamChartsService/GetGamesByConcurrentPlayers/v1/`);
  for (const r of body?.response?.ranks ?? []) out.set(r.appid, r.concurrent_in_game);
  // Fallback only for games missing from the live list (normally none).
  for (const appid of appids) {
    if (out.has(appid)) continue;
    const one = await fetchJson<{ response?: { player_count?: number } }>(
      `${WEB_API}/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appid}${keyParam}`,
      5000,
    );
    if (typeof one?.response?.player_count === "number") out.set(appid, one.response.player_count);
  }
  return out;
}

function toGame(r: ChartRank, d: AppDetailsEntry | undefined, players: number): RankedGame {
  const data = d?.data;
  const po = data?.price_overview;
  const isFree = data?.is_free === true;
  const name = data?.name ?? `app/${r.appid}`; // fallback, never drop the ranking
  const price = isFree
    ? { cents: 0, formatted: "Grátis", initial_cents: 0, discount_pct: 0 }
    : po
      ? {
          cents: po.final ?? null,
          formatted: po.final_formatted ?? null,
          initial_cents: po.initial ?? null,
          discount_pct: po.discount_percent ?? 0,
        }
      : null;
  return {
    appid: r.appid,
    rank: r.rank,
    name,
    slug: slugify(name, r.appid),
    image: capsuleImage(r.appid),
    headerUrl: data?.header_image ?? null,
    url: storeUrl(r.appid),
    players: { current: players, peak_24h: r.peak_in_game, last_week_rank: typeof r.last_week_rank === "number" ? r.last_week_rank : null },
    price,
    is_free: isFree,
    peak: r.peak_in_game,
    priceText: price?.formatted ?? null,
    discountPct: price?.discount_pct ?? 0,
    isFree,
    headerImage: capsuleImage(r.appid),
    storeUrl: storeUrl(r.appid),
  };
}

/** Top 100 most-played games, hydrated. Returns {games, stale}. */
export async function getRanking(limit = 100): Promise<{ games: RankedGame[]; stale: boolean }> {
  const ttl = 60_000; // ranking cache 60s
  const fresh = cacheGetFresh<RankedGame[]>("ranking", ttl);
  if (fresh) return { games: fresh.slice(0, limit), stale: false };

  const chart = await fetchJson<{ response?: { ranks?: ChartRank[] } }>(
    `${WEB_API}/ISteamChartsService/GetMostPlayedGames/v1/`,
  );
  const ranks = (chart?.response?.ranks ?? []).slice(0, 100);
  if (ranks.length === 0) {
    const staleGames = cacheGetStale<RankedGame[]>("ranking");
    return { games: (staleGames ?? []).slice(0, limit), stale: true };
  }

  const appids = ranks.map((r) => r.appid);
  const [details, live] = await Promise.all([getAppDetails(appids), getLiveCounts(appids)]);
  const games = ranks.map((r) => {
    const players = live.get(r.appid) ?? r.peak_in_game;
    recordHistory(r.appid, players);
    return toGame(r, details.get(r.appid), players);
  });
  cacheSet("ranking", games);
  return { games: games.slice(0, limit), stale: false };
}

/** Real Steam deals in BRL, from the store's "specials" + top-100 discounts. */
export async function getPromotions(limit = 10, minDiscount = 0): Promise<{ promos: Promotion[]; stale: boolean }> {
  const ttl = 900_000; // promotions cache 15 min
  const cached = cacheGet<Promotion[]>("promotions", ttl);
  if (cached && !cached.stale) {
    return { promos: cached.value.filter((p) => p.price.discount_pct >= minDiscount).slice(0, limit), stale: false };
  }

  const out: Promotion[] = [];
  const seen = new Set<number>();
  const featured = await fetchJson<{
    specials?: { items?: { id: number; name: string; final_price?: number; original_price?: number; discount_percent?: number }[] };
  }>(`${STORE_API}/featuredcategories?cc=br`);
  for (const item of featured?.specials?.items ?? []) {
    if (seen.has(item.id) || !item.discount_percent) continue;
    seen.add(item.id);
    const fmt = (cents?: number) =>
      typeof cents === "number"
        ? (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
        : null;
    out.push({
      appid: item.id,
      name: item.name,
      slug: slugify(item.name, item.id),
      image: capsuleImage(item.id),
      url: storeUrl(item.id),
      price: {
        cents: item.final_price ?? null,
        formatted: fmt(item.final_price),
        initial_cents: item.original_price ?? null,
        discount_pct: item.discount_percent,
      },
      is_free: false,
      headerUrl: null,
    });
  }
  // Hydrate hashed header_image for specials (ranking-filled rows already
  // carry it). Promotions are cached 15 min, so this runs rarely.
  {
    const need = out.filter((pr) => !pr.headerUrl).map((pr) => pr.appid);
    if (need.length > 0) {
      const details = await getAppDetails(need);
      for (const pr of out) {
        if (!pr.headerUrl) pr.headerUrl = details.get(pr.appid)?.data?.header_image ?? null;
      }
    }
  }
  if (out.length < limit) {
    const { games } = await getRanking(100);
    for (const g of games) {
      if (out.length >= limit) break;
      if (seen.has(g.appid) || (g.price?.discount_pct ?? 0) <= 0) continue;
      seen.add(g.appid);
      out.push({
        appid: g.appid,
        name: g.name,
        slug: g.slug,
        image: g.image,
        headerUrl: g.headerUrl ?? null,
        url: g.url,
        price: g.price ?? { cents: null, formatted: null, initial_cents: null, discount_pct: 0 },
        is_free: g.is_free,
      });
    }
  }
  out.sort((a, b) => b.price.discount_pct - a.price.discount_pct);
  if (out.length > 0) cacheSet("promotions", out);
  else if (cached) return { promos: cached.value.filter((p) => p.price.discount_pct >= minDiscount).slice(0, limit), stale: true };
  return { promos: out.filter((p) => p.price.discount_pct >= minDiscount).slice(0, limit), stale: false };
}

/** Free games: `is_free` verified via appdetails. */
export async function getFreeGames(limit = 100): Promise<RankedGame[]> {
  const { games } = await getRanking(100);
  return games.filter((g) => g.is_free).slice(0, limit);
}

/**
 * Trending / em alta: real rank movement from the official charts.
 * movement = last_week_rank - rank (positive = climbed). Games with no
 * last-week rank are treated as newcomers (movement 0). If fewer than
 * `limit` games climbed, fill with the hottest games right now
 * (current players closest to their 24h peak), so the section is never
 * invented — every row comes from the live Top 100.
 */
export async function getTrending(limit = 8): Promise<RankedGame[]> {
  const { games } = await getRanking(100);
  const withMovement = games
    .map((g) => ({ g, movement: (g.players.last_week_rank ?? g.rank) - g.rank }))
    .filter((x) => x.movement > 0)
    .sort((a, b) => b.movement - a.movement || b.g.players.current - a.g.players.current);
  const picked = withMovement.slice(0, limit).map((x) => x.g);
  if (picked.length < limit) {
    const pickedIds = new Set(picked.map((g) => g.appid));
    const hot = games
      .filter((g) => !pickedIds.has(g.appid) && g.players.peak_24h > 0)
      .sort((a, b) => b.players.current / b.players.peak_24h - a.players.current / a.players.peak_24h)
      .slice(0, limit - picked.length);
    picked.push(...hot);
  }
  return picked.slice(0, limit);
}

interface FeaturedItem {
  id: number;
  name: string;
  final_price?: number;
  original_price?: number;
  discount_percent?: number;
}

function toPromotion(item: FeaturedItem): Promotion {
  const fmt = (cents?: number) =>
    typeof cents === "number" && cents > 0
      ? (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
      : null;
  return {
    appid: item.id,
    name: item.name,
    slug: slugify(item.name, item.id),
    image: capsuleImage(item.id),
    headerUrl: null,
    url: storeUrl(item.id),
    price: {
      cents: item.final_price ?? null,
      formatted: fmt(item.final_price),
      initial_cents: item.original_price ?? null,
      discount_pct: item.discount_percent ?? 0,
    },
    is_free: false,
  };
}

/**
 * Lançamentos e em destaque: real data from featuredcategories
 * (new_releases + top_sellers, cc=br). No invented games or prices —
 * names/prices come straight from the Steam store feed.
 */
export async function getFeatured(limit = 8): Promise<{ featured: Promotion[]; stale: boolean }> {
  const ttl = 900_000; // 15 min
  const cached = cacheGet<Promotion[]>("featured", ttl);
  if (cached && !cached.stale) return { featured: cached.value.slice(0, limit), stale: false };

  const featured = await fetchJson<{
    new_releases?: { items?: FeaturedItem[] };
    top_sellers?: { items?: FeaturedItem[] };
  }>(`${STORE_API}/featuredcategories?cc=br`);
  const out: Promotion[] = [];
  const seen = new Set<number>();
  // New releases first (up to half), then top sellers to fill.
  const releases = featured?.new_releases?.items ?? [];
  const sellers = featured?.top_sellers?.items ?? [];
  for (const item of [...releases.slice(0, Math.ceil(limit / 2)), ...sellers]) {
    if (out.length >= limit) break;
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(toPromotion(item));
  }
  // Hydrate hashed header_image (featured feed has no image URL of its own).
  // Cached 15 min, so this runs rarely.
  if (out.length > 0) {
    const details = await getAppDetails(out.map((pr) => pr.appid));
    for (const pr of out) pr.headerUrl = details.get(pr.appid)?.data?.header_image ?? null;
  }
  if (out.length > 0) cacheSet("featured", out);
  else if (cached) return { featured: cached.value.slice(0, limit), stale: true };
  return { featured: out.slice(0, limit), stale: false };
}
