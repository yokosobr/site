export interface RankedGame {
  appid: number;
  rank: number;
  name: string;
  slug: string;
  /** Steam capsule 616x353 (lazy, fixed size — see Performance in README). */
  image: string;
  url: string;
  players: { current: number; peak_24h: number; last_week_rank: number | null };
  price: { cents: number | null; formatted: string | null; initial_cents: number | null; discount_pct: number } | null;
  is_free: boolean;
  /** Hashed header_image from appdetails (only image that exists for some games). */
  headerUrl?: string | null;
  // Legacy flat fields kept for the UI components built earlier.
  peak: number;
  priceText: string | null;
  discountPct: number;
  isFree: boolean;
  headerImage: string;
  storeUrl: string;
}

export interface Promotion {
  appid: number;
  name: string;
  slug: string;
  image: string;
  url: string;
  price: { cents: number | null; formatted: string | null; initial_cents: number | null; discount_pct: number };
  is_free: boolean;
  /** Hashed header_image from appdetails (only image that exists for some games). */
  headerUrl?: string | null;
}

export interface NewsItem {
  title: string;
  link: string;
  source: "IGN Brasil" | "PC Gamer";
  publishedAt: string | null;
  summary: string;
}

export interface HistoryPoint {
  t: string; // ISO timestamp
  players: number;
}

/** Public API envelope (v2) — every /api/* route returns this shape. */
export interface ApiEnvelope<T> {
  version: "v2";
  updated_at: string;
  stale: boolean;
  source: string;
  data: T;
}

export interface ApiErrorBody {
  version: "v2";
  updated_at: string;
  stale: boolean;
  source: string;
  error: { code: string; message: string };
}
