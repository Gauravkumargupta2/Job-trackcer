import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { parseApplication } from "@/lib/validate";
import { recordStatus } from "@/lib/applications";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const uid = await getUserId();
  if (!uid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = parseId(params.id);
  if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const parsed = parseApplication(await req.json().catch(() => null), true);
  if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const data = parsed.data;
  const keys = Object.keys(data); // keys are whitelisted in parseApplication
  if (!keys.length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 });

  const sets = keys.map((k, i) => `${k} = $${i + 3}`).join(", ");
  const db = await getDb();
  const r = await db.query(
    `UPDATE applications SET ${sets}, updated_at = now() WHERE id = $1 AND user_id = $2 RETURNING *`,
    [id, uid, ...keys.map((k) => data[k])]
  );
  if (!r.rowCount) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if ("status" in data) await recordStatus(db, id, r.rows[0].status);
  return NextResponse.json(r.rows[0]);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const uid = await getUserId();
  if (!uid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = parseId(params.id);
  if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const db = await getDb();
  const r = await db.query("DELETE FROM applications WHERE id = $1 AND user_id = $2", [id, uid]);
  if (!r.rowCount) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
