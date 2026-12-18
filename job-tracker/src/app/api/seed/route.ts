import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { recordStatus } from "@/lib/applications";
import { SOURCES } from "@/lib/types";

const COMPANIES = ["Infosys", "TCS", "Wipro", "Zoho", "Razorpay", "Swiggy", "Paytm", "Freshworks", "Adobe", "Microsoft", "Flipkart", "Cred", "PhonePe", "Atlassian", "Deloitte", "Accenture", "Cisco", "Siemens", "Honeywell", "Bosch", "Juspay", "Postman", "Groww", "Meesho"];
const ROLES = ["Software Engineer", "SDE I", "Associate Software Engineer", "Graduate Engineer Trainee", "Data Analyst", "Backend Developer", "Full Stack Developer", "Cloud Engineer"];
const LOCATIONS = ["Bengaluru", "Hyderabad", "Pune", "Gurugram", "Noida", "Remote", "Chennai"];

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const iso = (d: Date) => d.toISOString().slice(0, 10);

function randomStatus(): string {
  const r = Math.random();
  if (r < 0.12) return "Wishlist";
  if (r < 0.40) return "Applied";
  if (r < 0.55) return "OA";
  if (r < 0.72) return "Interview";
  if (r < 0.80) return "Offer";
  return "Rejected";
}

/** Adds ~24 demo applications so the dashboard has something to show. */
export async function POST() {
  const uid = await getUserId();
  if (!uid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();

  const companies = [...COMPANIES].sort(() => Math.random() - 0.5);
  for (let i = 0; i < 24; i++) {
    const status = randomStatus();
    const daysAgo = Math.floor(Math.random() * 70);
    const applied = new Date(Date.now() - daysAgo * 86400000);
    const followUp = new Date(Date.now() + (Math.floor(Math.random() * 8) - 3) * 86400000);
    const r = await db.query(
      `INSERT INTO applications (user_id, company, role, location, source, status, applied_date, follow_up_date, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [uid, companies[i % companies.length], pick(ROLES), pick(LOCATIONS), pick(SOURCES), status,
       status === "Wishlist" ? null : iso(applied),
       ["Applied", "OA", "Interview"].includes(status) ? iso(followUp) : null,
       "Sample data"]
    );
    const id = r.rows[0].id;
    // build realistic history so funnel numbers add up
    if (["OA", "Interview", "Offer"].includes(status)) await recordStatus(db, id, "OA");
    if (["Interview", "Offer"].includes(status)) await recordStatus(db, id, "Interview");
    await recordStatus(db, id, status);
  }
  return NextResponse.json({ ok: true });
}
