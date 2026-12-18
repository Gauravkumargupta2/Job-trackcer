"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { STATUSES, STATUS_LABELS, type Stats, type Status } from "@/lib/types";
import { STATUS_COLORS } from "@/components/StatusBadge";

function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="card">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [seeding, setSeeding] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/stats");
    if (res.ok) setStats(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function seed() {
    setSeeding(true);
    await fetch("/api/seed", { method: "POST" });
    await load();
    setSeeding(false);
  }

  if (!stats) return <p className="py-10 text-center text-slate-500">Loading dashboard…</p>;

  if (stats.total === 0) {
    return (
      <div className="card mx-auto mt-10 max-w-lg text-center">
        <h1 className="text-xl font-bold">Your dashboard is empty</h1>
        <p className="mt-2 text-slate-600">Add your first application, or load sample data to explore the analytics.</p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href="/applications" className="btn-primary">Add application</Link>
          <button onClick={seed} disabled={seeding} className="btn-secondary">
            {seeding ? "Loading…" : "Load sample data"}
          </button>
        </div>
      </div>
    );
  }

  const funnelData = [
    { stage: "Applied", count: stats.funnel.applied, fill: STATUS_COLORS.Applied },
    { stage: "Online Assessment", count: stats.funnel.oa, fill: STATUS_COLORS.OA },
    { stage: "Interview", count: stats.funnel.interview, fill: STATUS_COLORS.Interview },
    { stage: "Offer", count: stats.funnel.offer, fill: STATUS_COLORS.Offer },
  ];
  const pieData = STATUSES.filter((s) => stats.counts[s]).map((s) => ({
    name: STATUS_LABELS[s as Status],
    value: stats.counts[s],
    color: STATUS_COLORS[s as Status],
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link href="/applications" className="btn-secondary">View all applications</Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Total tracked" value={stats.total} />
        <StatCard label="Active" value={stats.active} hint="Applied, OA or interview" />
        <StatCard label="Response rate" value={`${stats.rates.response}%`} hint="Any reply, incl. rejection" />
        <StatCard label="Interview rate" value={`${stats.rates.interview}%`} hint="Of applications sent" />
        <StatCard label="Offer rate" value={`${stats.rates.offer}%`} hint="Of applications sent" />
      </div>

      {stats.followUps.length > 0 && (
        <div className="card border-amber-200 bg-amber-50">
          <h2 className="font-semibold text-amber-900">Follow-ups due</h2>
          <ul className="mt-2 space-y-1 text-sm text-amber-900">
            {stats.followUps.map((f) => (
              <li key={f.id}>
                <span className="font-medium">{f.company}</span> — {f.role}
                <span className="ml-2 text-amber-700">
                  ({f.follow_up_date < new Date().toISOString().slice(0, 10) ? "overdue since " : "due "}
                  {f.follow_up_date})
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 font-semibold">Application funnel</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={funnelData} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="stage" width={120} />
              <Tooltip />
              <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                {funnelData.map((d) => (
                  <Cell key={d.stage} fill={d.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="mb-3 font-semibold">Current status split</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={2}>
                {pieData.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="mb-3 font-semibold">Applications per week (last 12 weeks)</h2>
          {stats.weekly.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-500">Add applied dates to see your weekly pace.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={stats.weekly}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" name="Applications" stroke="#4f46e5" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2 className="mb-3 font-semibold">Which source works best?</h2>
          {stats.sources.length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-500">Set a source on your applications to compare them.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.sources}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="source" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" name="Applications" fill="#93c5fd" radius={[4, 4, 0, 0]} />
                <Bar dataKey="interviews" name="Reached interview" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
