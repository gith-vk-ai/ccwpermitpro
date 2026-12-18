// D1-backed duplicate protection for /api/newsbreak-postback (schema: migrations/0001_postbacks.sql).
// Every state change is a single conditional SQL statement (or one D1 batch,
// which runs as a transaction), so concurrent postbacks for the same SubID
// cannot both win the claim.

// A row still "pending" after this long means the Worker stopped mid-request:
// NewsBreak may or may not have received it, so it becomes "unknown", never a resend.
export const STALE_PENDING_MS = 120_000;

const CLAIM_NEW = `INSERT INTO postbacks (subid, status, revenue, attempts, created_at, updated_at)
  VALUES (?1, 'pending', ?2, 1, ?3, ?3) ON CONFLICT (subid) DO NOTHING`;
const RECLAIM_REJECTED = `UPDATE postbacks SET status = 'pending', revenue = ?2, attempts = attempts + 1,
  upstream_status = NULL, updated_at = ?3 WHERE subid = ?1 AND status = 'rejected'`;
const READ = `SELECT status, revenue, updated_at FROM postbacks WHERE subid = ?1`;
const STALE_TO_UNKNOWN = `UPDATE postbacks SET status = 'unknown', updated_at = ?2
  WHERE subid = ?1 AND status = 'pending' AND updated_at < ?3`;
const FINISH = `UPDATE postbacks SET status = ?2, upstream_status = ?3, updated_at = ?4
  WHERE subid = ?1 AND status = 'pending'`;
const REVIEW = `INSERT INTO postback_review (subid, revenue, reason, upstream_status, created_at)
  VALUES (?1, ?2, ?3, ?4, ?5)`;

/**
 * @param {D1Database} db
 * @param {() => number} now  injectable clock (tests)
 */
export function d1Ledger(db, now = () => Date.now()) {
  return {
    /** → "new" (caller may send) | "sent" | "pending" | "unknown" */
    async claim(subid, value) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const t = now();
        const inserted = await db.prepare(CLAIM_NEW).bind(subid, value, t).run();
        if (inserted.meta.changes === 1) return "new";

        const reclaimed = await db.prepare(RECLAIM_REJECTED).bind(subid, value, t).run();
        if (reclaimed.meta.changes === 1) return "new";

        const row = await db.prepare(READ).bind(subid).first();
        if (!row) continue; // vanished between statements (manual cleanup) → try again
        if (row.status === "rejected") continue; // lost a race for the retry → re-evaluate

        if (row.status === "pending" && row.updated_at < t - STALE_PENDING_MS) {
          const [stale] = await db.batch([
            db.prepare(STALE_TO_UNKNOWN).bind(subid, t, t - STALE_PENDING_MS),
            db.prepare(REVIEW).bind(subid, row.revenue, "stale_pending", null, t),
          ]);
          if (stale.meta.changes === 1) return "unknown";
          continue;
        }
        return row.status; // "sent" | "pending" | "unknown"
      }
      throw new Error("ledger claim did not settle");
    },

    async markSent(subid, upstreamStatus) {
      await db.prepare(FINISH).bind(subid, "sent", upstreamStatus, now()).run();
    },

    /** Definite rejection: not accepted by NewsBreak, a later postback may retry. */
    async markRejected(subid, upstreamStatus) {
      await db.prepare(FINISH).bind(subid, "rejected", upstreamStatus, now()).run();
    },

    /** Unknown outcome: block automatic resends and record it for review. */
    async markUnknown(subid, value, reason, upstreamStatus = null) {
      const t = now();
      await db.batch([
        db.prepare(FINISH).bind(subid, "unknown", upstreamStatus, t),
        db.prepare(REVIEW).bind(subid, value, reason, upstreamStatus, t),
      ]);
    },
  };
}
