import type { HistoryPoint } from "./types";

// Player-count history, kept in memory and appended every time the
// ranking is refreshed (at most one point per 5 minutes per game).
// On Vercel serverless this resets when a function instance is recycled,
// so it is a short-term chart only. For a permanent history (30/90 days,
// like SteamDB), plug in Vercel KV / Upstash Redis here and read from it
// in /api/history instead — see README.md.
const MAX_POINTS = 288; // 24h at 5-minute intervals
const byApp = new Map<number, HistoryPoint[]>();

export function recordHistory(appid: number, players: number): void {
  const now = new Date().toISOString();
  const list = byApp.get(appid) ?? [];
  const last = list[list.length - 1];
  if (last && Date.now() - new Date(last.t).getTime() < 5 * 60 * 1000) return;
  list.push({ t: now, players });
  while (list.length > MAX_POINTS) list.shift();
  byApp.set(appid, list);
}

export function getHistory(appid: number): HistoryPoint[] {
  return byApp.get(appid) ?? [];
}
