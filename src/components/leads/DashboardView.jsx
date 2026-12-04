"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Clock, Flame, PhoneCall, Users } from "lucide-react";
import { StatusDonut } from "@/components/admin/Charts";

function Card({ title, hint, children, className = "" }) {
  return (
    <section className={`rounded-xl border bg-white p-4 shadow-sm ${className}`}>
      <h2 className="font-bold">{title}</h2>
      {hint ? <p className="mb-3 text-xs text-gray-500">{hint}</p> : <div className="mb-3" />}
      {children}
    </section>
  );
}

function Kpi({ label, value, sub, icon: Icon }) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{label}</span>
        <Icon className="h-4 w-4 text-gray-400" />
      </div>
      <p className="mt-1 text-3xl font-black">{value}</p>
      <p className="mt-1 text-xs text-gray-500">{sub}</p>
    </div>
  );
}

const shortDay = (iso) => new Date(iso + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
export const RANGES = [
  { key: "today", label: "Today", scope: "Received today" },
  { key: "7d", label: "7 days", scope: "Received in the last 7 days" },
  { key: "30d", label: "30 days", scope: "Received in the last 30 days" },
  { key: "month", label: "This month", scope: "Received this month" },
  { key: "90d", label: "90 days", scope: "Received in the last 90 days" },
  { key: "all", label: "All time", scope: "All leads received" },
];

const percent = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}% of leads` : "no leads yet");

// The legacy dashboard (contact leads summary) laid out like the /admin Overview: four numbers,
// a leads-over-time area chart and a status donut. summary: { totals, weekly } from /dashboard/summary.
export default function DashboardView({ summary, range, onRangeChange, loading = false }) {
  const t = summary.totals || { total: 0, new: 0, contacted: 0, qualified: 0, hot: 0 };
  const good = (t.qualified || 0) + (t.hot || 0);
  const series = (summary.series || summary.weekly || []).map((w) => ({ ...w, label: shortDay(w.start || w.weekStart) }));
  const daily = summary.bucket === "day";
  const scope = RANGES.find((r) => r.key === range)?.scope || "All leads received";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">Dashboard</h1>
          <p className="text-sm text-gray-500">How leads are doing, and what needs a reply.</p>
        </div>
        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Time range">
          {RANGES.map((r) => (
            <button
              key={r.key}
              role="tab"
              aria-selected={range === r.key}
              onClick={() => onRangeChange(r.key)}
              className={`rounded-full px-3 py-1 text-sm font-semibold transition-colors ${
                range === r.key ? "bg-[#D6312F] text-white" : "border bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 transition-opacity ${loading ? "opacity-60" : ""}`}>
        <Kpi label="Total leads" value={t.total} sub={scope} icon={Users} />
        <Kpi label="Waiting for a first reply" value={t.new} sub={percent(t.new, t.total)} icon={Clock} />
        <Kpi label="Contacted" value={t.contacted} sub={percent(t.contacted, t.total)} icon={PhoneCall} />
        <Kpi label="Qualified or hot" value={good} sub={percent(good, t.total)} icon={Flame} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title={daily ? "Leads per day" : "Leads per week"} hint={scope} className="lg:col-span-2">
          <div className="h-64 w-full" role="img" aria-label={daily ? "Leads per day" : "Leads per week"}>
            <ResponsiveContainer>
              <AreaChart data={series} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="weeklyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D6312F" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#D6312F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [v, "Leads"]} labelFormatter={(l) => (daily ? l : `Week of ${l}`)} />
                <Area type="monotone" dataKey="count" stroke="#D6312F" strokeWidth={2} fill="url(#weeklyFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="By status">
          <StatusDonut byStatus={t} />
        </Card>
      </div>
    </div>
  );
}
