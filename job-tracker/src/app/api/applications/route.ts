import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { parseApplication } from "@/lib/validate";
import { recordStatus } from "@/lib/applications";

export const dynamic = "force-dynamic";

export async function GET() {
  const uid = await getUserId();
  if (!uid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  const r = await db.query(
    "SELECT * FROM applications WHERE user_id = $1 ORDER BY COALESCE(applied_date, created_at::date) DESC, id DESC",
    [uid]
  );
  return NextResponse.json(r.rows);
}

export async function POST(req: Request) {
  const uid = await getUserId();
  if (!uid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = parseApplication(await req.json().catch(() => null));
  if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const d = parsed.data;

  const db = await getDb();
  const r = await db.query(
    `INSERT INTO applications
       (user_id, company, role, location, job_url, source, salary, status, applied_date, follow_up_date, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [uid, d.company, d.role, d.location ?? null, d.job_url ?? null, d.source ?? null, d.salary ?? null,
     d.status, d.applied_date ?? null, d.follow_up_date ?? null, d.notes ?? null]
  );
  await recordStatus(db, r.rows[0].id, r.rows[0].status);
  return NextResponse.json(r.rows[0], { status: 201 });
}
