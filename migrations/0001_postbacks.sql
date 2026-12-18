-- NewsBreak S2S postback ledger (Cloudflare D1).
-- One row per CPV One SubID. The NewsBreak callback is deliberately NOT stored.
--   pending  = claimed, request to NewsBreak in flight
--   sent     = NewsBreak answered 2xx (final; later postbacks for this SubID are duplicates)
--   rejected = NewsBreak answered a definite 4xx (not accepted; a later postback may retry)
--   unknown  = outcome unknown (timeout, network error, 5xx/408, stale pending):
--              NewsBreak may have accepted it, so nothing is resent automatically;
--              see postback_review and resolve by hand (README).
CREATE TABLE postbacks (
  subid           TEXT    PRIMARY KEY,
  status          TEXT    NOT NULL CHECK (status IN ('pending', 'sent', 'rejected', 'unknown')),
  revenue         REAL    NOT NULL,
  attempts        INTEGER NOT NULL DEFAULT 1,
  upstream_status INTEGER,
  created_at      INTEGER NOT NULL, -- epoch ms
  updated_at      INTEGER NOT NULL  -- epoch ms
);

-- Separate record of every postback whose outcome at NewsBreak is unknown.
CREATE TABLE postback_review (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  subid           TEXT    NOT NULL,
  revenue         REAL    NOT NULL,
  reason          TEXT    NOT NULL CHECK (reason IN ('timeout', 'network', 'http_status', 'stale_pending')),
  upstream_status INTEGER,
  created_at      INTEGER NOT NULL, -- epoch ms
  resolved_at     INTEGER,
  resolution      TEXT
);

CREATE INDEX postback_review_open ON postback_review (resolved_at, created_at);
