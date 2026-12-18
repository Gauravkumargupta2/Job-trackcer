import type { Pool } from "pg";

/**
 * Logs a status in the history table (once per application+status).
 * Any status other than Wishlist also implies the application was "Applied",
 * so funnel analytics stay consistent even if the user skips a step.
 */
export async function recordStatus(db: Pool, appId: number, status: string) {
  const stages = status === "Wishlist" ? ["Wishlist"] : Array.from(new Set(["Applied", status]));
  for (const s of stages) {
    await db.query(
      `INSERT INTO status_history (application_id, status)
       SELECT $1::int, $2::text
       WHERE NOT EXISTS (
         SELECT 1 FROM status_history WHERE application_id = $1::int AND status = $2::text
       )`,
      [appId, s]
    );
  }
}
