import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import { startSession } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!name || name.length > 80) return NextResponse.json({ error: "Please enter your name" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });

  const db = await getDb();
  const exists = await db.query("SELECT 1 FROM users WHERE email = $1", [email]);
  if (exists.rowCount) return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });

  const hash = await bcrypt.hash(password, 10);
  const r = await db.query("INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id", [name, email, hash]);
  await startSession(r.rows[0].id);
  return NextResponse.json({ ok: true }, { status: 201 });
}
