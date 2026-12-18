"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import ApplicationForm from "@/components/ApplicationForm";
import StatusBadge from "@/components/StatusBadge";
import { STATUSES, STATUS_LABELS, type Application, type Status } from "@/lib/types";

export default function ApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("All");
  const [editing, setEditing] = useState<Application | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/applications");
    if (res.ok) setApps(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter(
      (a) =>
        (filter === "All" || a.status === filter) &&
        (!q || `${a.company} ${a.role} ${a.location ?? ""}`.toLowerCase().includes(q))
    );
  }, [apps, query, filter]);

  async function changeStatus(a: Application, status: Status) {
    setApps((prev) => prev.map((x) => (x.id === a.id ? { ...x, status } : x))); // optimistic
    const res = await fetch(`/api/applications/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) load();
  }

  async function remove(a: Application) {
    if (!confirm(`Delete ${a.role} at ${a.company}?`)) return;
    await fetch(`/api/applications/${a.id}`, { method: "DELETE" });
    load();
  }

  const overdue = (d: string | null, s: string) =>
    !!d && ["Applied", "OA", "Interview"].includes(s) && d < new Date().toISOString().slice(0, 10);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Applications</h1>
        <button
          className="btn-primary"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          + Add application
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          className="input max-w-xs"
          placeholder="Search company, role, location…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select className="input max-w-[200px]" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-x-auto !p-0">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Company / Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Applied</th>
              <th className="px-4 py-3">Follow up</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Loading…</td></tr>
            )}
            {!loading && visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  {apps.length === 0 ? "No applications yet. Add your first one!" : "No applications match your filters."}
                </td>
              </tr>
            )}
            {visible.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-medium">
                    {a.job_url ? (
                      <a href={a.job_url} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 hover:underline">
                        {a.company}
                      </a>
                    ) : (
                      a.company
                    )}
                  </div>
                  <div className="text-slate-500">
                    {a.role}
                    {a.location ? ` · ${a.location}` : ""}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={a.status} />
                    <select
                      aria-label="Change status"
                      className="w-7 cursor-pointer rounded border border-slate-200 bg-white py-0.5 text-xs text-slate-500"
                      value=""
                      onChange={(e) => e.target.value && changeStatus(a, e.target.value as Status)}
                    >
                      <option value="">▾</option>
                      {STATUSES.filter((s) => s !== a.status).map((s) => (
                        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{a.source ?? "—"}</td>
                <td className="px-4 py-3 text-slate-600">{a.applied_date ?? "—"}</td>
                <td className={`px-4 py-3 ${overdue(a.follow_up_date, a.status) ? "font-medium text-red-600" : "text-slate-600"}`}>
                  {a.follow_up_date ?? "—"}
                  {overdue(a.follow_up_date, a.status) && " (overdue)"}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    className="mr-3 text-indigo-600 hover:underline"
                    onClick={() => {
                      setEditing(a);
                      setShowForm(true);
                    }}
                  >
                    Edit
                  </button>
                  <button className="text-red-600 hover:underline" onClick={() => remove(a)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <ApplicationForm
          initial={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            load();
          }}
        />
      )}
    </div>
  );
}
