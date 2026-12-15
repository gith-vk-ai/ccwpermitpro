import { stateNames } from "@/config/geo";

export type GeoSuggestion = {
  stateCode: string;
  stateName: string;
  /** Approximate city from Cloudflare (often missing or imprecise); kept for future use, never stored. */
  city: string | null;
};

const TIMEOUT_MS = 1500;

/**
 * Asks the site's own Worker (/api/geo) for the visitor's approximate US state.
 * Returns null whenever the answer is missing, outside the US, unknown, slow,
 * or the endpoint doesn't exist (e.g. `next dev`) — the quiz then simply shows
 * the normal choice. Nothing is stored.
 */
export async function fetchGeoSuggestion(): Promise<GeoSuggestion | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch("/api/geo", { cache: "no-store", signal: controller.signal });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (!data || typeof data !== "object") return null;
    const { country, region, regionCode, city } = data as Record<string, unknown>;
    if (country !== "US" || typeof regionCode !== "string") return null;
    const code = regionCode.toUpperCase();
    if (!stateNames[code]) return null;
    const stateName = typeof region === "string" && region ? region : stateNames[code];
    return { stateCode: code, stateName, city: typeof city === "string" && city ? city : null };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}
