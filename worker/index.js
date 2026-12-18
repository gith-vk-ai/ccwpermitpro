// Runs before the static assets: sends every request to the canonical
// https://www.ccwpermitpro.com origin (301), answers /api/geo and
// /api/newsbreak-postback, then serves the static site.
import { handleNewsbreakPostback } from "./newsbreak-postback.js";
import { d1Ledger } from "./postback-ledger.js";

const CANONICAL_HOST = "www.ccwpermitpro.com";
const REDIRECT_HOSTS = new Set(["ccwpermitpro.com"]);

// Per-visitor answer: must never be stored by the browser, Cloudflare or any proxy.
const GEO_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "private, no-store, max-age=0",
  "cdn-cache-control": "no-store",
  "x-robots-tag": "noindex",
};

/**
 * Approximate visitor location from Cloudflare's own request metadata
 * (request.cf). No external lookup, no GPS, and nothing is stored or logged:
 * the IP address is never read here.
 */
function geo(request) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { ...GEO_HEADERS, allow: "GET, HEAD" } });
  }
  const cf = request.cf || {};
  const body = {
    country: typeof cf.country === "string" ? cf.country : null,
    region: typeof cf.region === "string" && cf.region ? cf.region : null,
    regionCode: typeof cf.regionCode === "string" && cf.regionCode ? cf.regionCode : null,
    city: typeof cf.city === "string" && cf.city ? cf.city : null,
  };
  return new Response(request.method === "HEAD" ? null : JSON.stringify(body), { headers: GEO_HEADERS });
}

/**
 * Duplicate-protection store for the NewsBreak postback: D1 binding POSTBACK_DB
 * (wrangler.jsonc, schema in migrations/). Without the binding the endpoint
 * answers 503 and forwards nothing (fail closed).
 */
function postbackLedger(env) {
  return env && env.POSTBACK_DB ? d1Ledger(env.POSTBACK_DB) : null;
}

const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const wrongHost = REDIRECT_HOSTS.has(url.hostname);
    const insecure = url.protocol === "http:" && (wrongHost || url.hostname === CANONICAL_HOST);
    if (wrongHost || insecure) {
      url.protocol = "https:";
      url.hostname = CANONICAL_HOST;
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === "/api/geo" || url.pathname === "/api/geo/") return geo(request);
    if (url.pathname === "/api/newsbreak-postback" || url.pathname === "/api/newsbreak-postback/") {
      return handleNewsbreakPostback(request, env, { ledger: postbackLedger(env) });
    }
    return env.ASSETS.fetch(request);
  },
};

export default worker;
