import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import type { Stats } from "@/lib/types";

export const dynamic = "force-dynamic";

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

export async function GET() {
  const uid = await getUserId();
  if (!uid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();

  const [statusRows, funnelRows, weeklyRows, sourceRows, followRows] = await Promise.all([
    db.query(`SELECT status, COUNT(*)::int AS c FROM applications WHERE user_id = $1 GROUP BY status`, [uid]),

    // Funnel uses status history, so a rejected application still counts for the stages it reached
    db.query(
      `SELECT
         COUNT(DISTINCT h.application_id) FILTER (WHERE h.status = 'Applied')::int AS applied,
         COUNT(DISTINCT h.application_id) FILTER (WHERE h.status = 'OA')::int AS oa,
         COUNT(DISTINCT h.application_id) FILTER (WHERE h.status IN ('Interview','Offer'))::int AS interview,
         COUNT(DISTINCT h.application_id) FILTER (WHERE h.status = 'Offer')::int AS offer,
         COUNT(DISTINCT h.application_id) FILTER (WHERE h.status = 'Rejected')::int AS rejected,
         COUNT(DISTINCT h.application_id) FILTER (WHERE h.status IN ('OA','Interview','Offer','Rejected'))::int AS responded
       FROM status_history h JOIN applications a ON a.id = h.application_id
       WHERE a.user_id = $1`,
      [uid]
    ),

    db.query(
      `SELECT to_char(wk, 'DD Mon') AS week, c AS count FROM (
         SELECT date_trunc('week', applied_date) AS wk, COUNT(*)::int AS c
         FROM applications
         WHERE user_id = $1 AND applied_date IS NOT NULL AND applied_date >= CURRENT_DATE - INTERVAL '12 weeks'
         GROUP BY 1
       ) t ORDER BY wk`,
      [uid]
    ),

    db.query(
      `SELECT COALESCE(NULLIF(a.source, ''), 'Other') AS source,
              COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE EXISTS (
                SELECT 1 FROM status_history h
                WHERE h.application_id = a.id AND h.status IN ('Interview','Offer')
              ))::int AS interviews
       FROM applications a
       WHERE a.user_id = $1 AND a.status <> 'Wishlist'
       GROUP BY 1 ORDER BY total DESC`,
      [uid]
    ),

    db.query(
      `SELECT id, company, role, follow_up_date, status FROM applications
       WHERE user_id = $1 AND follow_up_date IS NOT NULL
         AND follow_up_date <= CURRENT_DATE + 3
         AND status IN ('Applied','OA','Interview')
       ORDER BY follow_up_date LIMIT 8`,
      [uid]
    ),
  ]);

  const counts: Record<string, number> = {};
  for (const r of statusRows.rows) counts[r.status] = r.c;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const f = funnelRows.rows[0] ?? { applied: 0, oa: 0, interview: 0, offer: 0, rejected: 0, responded: 0 };

  const stats: Stats = {
    total,
    active: (counts.Applied ?? 0) + (counts.OA ?? 0) + (counts.Interview ?? 0),
    counts,
    funnel: f,
    rates: {
      response: pct(f.responded, f.applied),
      interview: pct(f.interview, f.applied),
      offer: pct(f.offer, f.applied),
    },
    weekly: weeklyRows.rows,
    sources: sourceRows.rows,
    followUps: followRows.rows,
  };
  return NextResponse.json(stats);
}
