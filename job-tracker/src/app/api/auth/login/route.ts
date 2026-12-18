import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import { startSession } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  if (!email || !password) return NextResponse.json({ error: "Email and password are required" }, { status: 400 });

  const db = await getDb();
  const r = await db.query("SELECT id, password_hash FROM users WHERE email = $1", [email]);
  const user = r.rows[0];
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

  await startSession(user.id);
  return NextResponse.json({ ok: true });
}
