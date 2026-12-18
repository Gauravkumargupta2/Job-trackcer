"use client";

import { useState } from "react";
import { SOURCES, STATUSES, STATUS_LABELS, type Application } from "@/lib/types";

const today = () => new Date().toISOString().slice(0, 10);

export default function ApplicationForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: Application | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const editing = !!initial;
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const payload = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await fetch(editing ? `/api/applications/${initial!.id}` : "/api/applications", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return setError(data.error || "Could not save");
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4" onClick={onClose}>
      <div className="card my-8 w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{editing ? "Edit application" : "Add application"}</h2>
          <button onClick={onClose} className="text-2xl leading-none text-slate-400 hover:text-slate-600" aria-label="Close">×</button>
        </div>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Company *</label>
            <input name="company" className="input" required defaultValue={initial?.company} />
          </div>
          <div>
            <label className="label">Role *</label>
            <input name="role" className="input" required defaultValue={initial?.role} />
          </div>
          <div>
            <label className="label">Location</label>
            <input name="location" className="input" defaultValue={initial?.location ?? ""} />
          </div>
          <div>
            <label className="label">Salary / CTC</label>
            <input name="salary" className="input" placeholder="e.g. 8 LPA" defaultValue={initial?.salary ?? ""} />
          </div>
          <div>
            <label className="label">Status</label>
            <select name="status" className="input" defaultValue={initial?.status ?? "Applied"}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Source</label>
            <select name="source" className="input" defaultValue={initial?.source ?? ""}>
              <option value="">—</option>
              {SOURCES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Applied on</label>
            <input name="applied_date" type="date" className="input" defaultValue={initial ? initial.applied_date ?? "" : today()} />
          </div>
          <div>
            <label className="label">Follow up on</label>
            <input name="follow_up_date" type="date" className="input" defaultValue={initial?.follow_up_date ?? ""} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Job link</label>
            <input name="job_url" type="url" className="input" placeholder="https://" defaultValue={initial?.job_url ?? ""} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Notes</label>
            <textarea name="notes" rows={3} className="input" defaultValue={initial?.notes ?? ""} />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{error}</p>}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
