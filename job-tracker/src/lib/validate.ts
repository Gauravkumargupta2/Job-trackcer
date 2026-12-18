import { STATUSES } from "./types";

export const FIELDS = [
  "company",
  "role",
  "location",
  "job_url",
  "source",
  "salary",
  "status",
  "applied_date",
  "follow_up_date",
  "notes",
] as const;

type Parsed = { data: Record<string, string | null>; error?: undefined } | { data?: undefined; error: string };

/** Validates and normalises an application payload. `partial` = PATCH (only fields present are checked). */
export function parseApplication(body: unknown, partial = false): Parsed {
  if (!body || typeof body !== "object") return { error: "Invalid request body" };
  const src = body as Record<string, unknown>;
  const out: Record<string, string | null> = {};

  for (const f of FIELDS) {
    if (!(f in src)) continue;
    const raw = src[f];
    if (raw !== undefined && raw !== null && typeof raw !== "string") return { error: `${f} must be text` };
    const v = (raw ?? "").trim();
    if (v.length > (f === "notes" ? 2000 : 300)) return { error: `${f} is too long` };
    if ((f === "applied_date" || f === "follow_up_date") && v) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) {
        return { error: `${f} must be a valid date` };
      }
    }
    out[f] = v === "" ? null : v;
  }

  if (!partial) {
    if (!out.company) return { error: "Company is required" };
    if (!out.role) return { error: "Role is required" };
    if (!("status" in out)) out.status = "Applied";
  } else {
    if ("company" in out && !out.company) return { error: "Company is required" };
    if ("role" in out && !out.role) return { error: "Role is required" };
  }
  if ("status" in out && (!out.status || !(STATUSES as readonly string[]).includes(out.status))) {
    return { error: "Invalid status" };
  }
  return { data: out };
}
