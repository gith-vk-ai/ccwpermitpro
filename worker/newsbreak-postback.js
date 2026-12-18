// GET /api/newsbreak-postback — server-to-server conversion relay:
// MaxBounty → CPV One (Traffic Source Postback, GET) → this Worker → NewsBreak (POST).
//
// Query parameters (all required):
//   secret   = shared token; must equal the Worker Secret NEWSBREAK_POSTBACK_SECRET
//   callback = NewsBreak's external click ID ({!tscode!} in CPV One)
//   revenue  = affiliate commission actually earned ({!revenue!})
//   subid    = CPV One's internal SubID ({!subid!}), used as the duplicate key
//
// Nothing from the quiz ever reaches this endpoint or NewsBreak. The secret, the
// NewsBreak callback and NewsBreak's response body are never logged.
//
// Outcomes at NewsBreak:
//   2xx                → sent (final)
//   4xx except 408     → rejected: definitely not accepted, a later postback may retry
//   408, 5xx, timeout,
//   network error      → unknown: NewsBreak may have accepted it, so it is NEVER
//                        resent automatically; recorded in postback_review

export const NEWSBREAK_ATTRIBUTE_URL = "https://business.newsbreak.com/tracking/attributev2";
// Kept as a string: the ID is larger than Number.MAX_SAFE_INTEGER.
export const NEWSBREAK_TRACKING_ID = "2090873523746541569";
export const NEWSBREAK_EVENT_TYPE = "complete_payment";

const UPSTREAM_TIMEOUT_MS = 10_000;
const MIN_SECRET_LENGTH = 32;
const MAX_REVENUE = 10_000;

const HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "private, no-store, max-age=0",
  "cdn-cache-control": "no-store",
  "x-robots-tag": "noindex",
};

function reply(status, body, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...HEADERS, ...extra } });
}

/**
 * Raw query parsing: unlike URLSearchParams, a literal "+" stays "+" (a
 * callback token may contain it and a tracker may not percent-encode it).
 * Repeated keys are rejected by marking them ambiguous.
 */
export function parseQuery(search) {
  const out = new Map();
  const raw = search.startsWith("?") ? search.slice(1) : search;
  if (!raw) return out;
  for (const pair of raw.split("&")) {
    if (!pair) continue;
    const eq = pair.indexOf("=");
    const k = eq === -1 ? pair : pair.slice(0, eq);
    const v = eq === -1 ? "" : pair.slice(eq + 1);
    let key;
    let value;
    try {
      key = decodeURIComponent(k);
      value = decodeURIComponent(v);
    } catch {
      return null; // malformed percent-encoding
    }
    out.set(key, out.has(key) ? undefined : value);
  }
  return out;
}

// Unreplaced tracker macros must never be forwarded as real values.
const MACRO = /\{!|!\}|__[A-Z_]+__|\{[a-z_]+\}/;

export function validate(params) {
  const errors = [];
  const callback = params.get("callback");
  const revenue = params.get("revenue");
  const subid = params.get("subid");

  if (typeof callback !== "string" || !/^[\x21-\x7E]{8,1024}$/.test(callback) || MACRO.test(callback)) {
    errors.push("callback");
  }
  let value = NaN;
  if (typeof revenue === "string" && /^\d{1,5}(\.\d{1,4})?$/.test(revenue)) {
    value = Math.round(Number(revenue) * 100) / 100;
  }
  if (!(value > 0 && value <= MAX_REVENUE)) errors.push("revenue");
  if (typeof subid !== "string" || !/^[A-Za-z0-9_-]{4,128}$/.test(subid)) errors.push("subid");

  return errors.length ? { ok: false, errors } : { ok: true, callback, value, subid };
}

async function sha256(text) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}

/** Constant-time comparison (hashing first makes lengths equal). */
export async function secretMatches(given, expected) {
  if (typeof given !== "string" || typeof expected !== "string") return false;
  const [a, b] = await Promise.all([sha256(given), sha256(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function log(event, fields) {
  // Only non-secret, non-personal operational fields. Never the secret or the callback.
  console.log(JSON.stringify({ src: "newsbreak-postback", event, ...fields }));
}

/**
 * Duplicate protection (worker/postback-ledger.js). `ledger` must offer atomic claims:
 *   claim(subid, value) → "new" | "sent" | "pending" | "unknown"
 *   markSent(subid, upstreamStatus)
 *   markRejected(subid, upstreamStatus)              // definite rejection, retry allowed
 *   markUnknown(subid, value, reason, upstreamStatus) // blocks resends, recorded for review
 * Without a ledger the endpoint fails closed (503) and forwards nothing.
 */
export async function handleNewsbreakPostback(request, env, { ledger, fetchImpl = fetch } = {}) {
  if (request.method !== "GET") {
    return reply(405, { status: "method_not_allowed" }, { allow: "GET" });
  }

  const expected = env && env.NEWSBREAK_POSTBACK_SECRET;
  if (typeof expected !== "string" || expected.length < MIN_SECRET_LENGTH) {
    log("not_configured", { reason: "secret" });
    return reply(503, { status: "not_configured" });
  }

  const params = parseQuery(new URL(request.url).search);
  if (!params || !(await secretMatches(params.get("secret"), expected))) {
    log("unauthorized", {});
    return reply(401, { status: "unauthorized" });
  }

  const input = validate(params);
  if (!input.ok) {
    log("invalid", { fields: input.errors });
    return reply(400, { status: "invalid", fields: input.errors });
  }
  const { callback, value, subid } = input;

  if (!ledger) {
    log("not_configured", { reason: "ledger", subid });
    return reply(503, { status: "not_configured" });
  }

  let claim;
  try {
    claim = await ledger.claim(subid, value);
  } catch {
    log("ledger_error", { subid });
    return reply(503, { status: "ledger_unavailable" });
  }
  if (claim === "sent") {
    log("duplicate", { subid });
    return reply(200, { status: "duplicate" });
  }
  if (claim === "pending") {
    log("in_progress", { subid });
    return reply(409, { status: "in_progress" });
  }
  if (claim === "unknown") {
    log("needs_review", { subid });
    return reply(409, { status: "needs_review" });
  }
  if (claim !== "new") {
    log("ledger_error", { subid });
    return reply(503, { status: "ledger_unavailable" });
  }

  const payload = JSON.stringify({
    callback,
    tracking_id: NEWSBREAK_TRACKING_ID,
    event_type: NEWSBREAK_EVENT_TYPE,
    nb_value: value,
  });

  let upstream;
  try {
    upstream = await fetchImpl(NEWSBREAK_ATTRIBUTE_URL, {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: payload,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (err) {
    // The request may have reached NewsBreak: never resend automatically.
    const timeout = err && (err.name === "TimeoutError" || err.name === "AbortError");
    const reason = timeout ? "timeout" : "network";
    const recorded = await ledger.markUnknown(subid, value, reason, null).then(() => true, () => false);
    log("unknown_outcome", { subid, value, reason, recorded });
    return reply(timeout ? 504 : 502, { status: "unknown_outcome", reason });
  }

  // Only the length of NewsBreak's body is kept (a successful call returns an empty body).
  const bodyLength = (await upstream.arrayBuffer().catch(() => new ArrayBuffer(0))).byteLength;
  const code = upstream.status;

  if (upstream.ok) {
    // If this write fails the row stays "pending" and later turns "unknown" (review), never a resend.
    const recorded = await ledger.markSent(subid, code).then(() => true, () => false);
    log("sent", { subid, value, upstream: code, body_length: bodyLength, recorded });
    return reply(200, { status: "sent", newsbreak_status: code });
  }

  if (code >= 500 || code === 408) {
    const recorded = await ledger.markUnknown(subid, value, "http_status", code).then(() => true, () => false);
    log("unknown_outcome", { subid, value, reason: "http_status", upstream: code, body_length: bodyLength, recorded });
    return reply(502, { status: "unknown_outcome", reason: "http_status", newsbreak_status: code });
  }

  const recorded = await ledger.markRejected(subid, code).then(() => true, () => false);
  log("rejected", { subid, value, upstream: code, body_length: bodyLength, recorded });
  return reply(502, { status: "newsbreak_rejected", newsbreak_status: code });
}
