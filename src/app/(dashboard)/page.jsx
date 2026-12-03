"use client";

import React, { useEffect, useMemo, useState } from "react";
import api  from "@/lib/axios"
import {
  Users,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as ReTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

// ===== Components =====
function StatCard({
  label,
  value,
  colorClasses,
  icon,
}) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className={`mt-1 text-3xl font-black ${colorClasses || "text-gray-900"}`}>
            {value}
          </p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50">
          {icon || <Users className="text-[#D6312F]" size={20} />}
        </div>
      </div>
    </div>
  );
}

function StatusPie({ data }) {
  // optional color palette (kept neutral; feel free to tweak)
  const COLORS = ["#2563eb", "#d97706", "#7c3aed", "#ea580c", "#6b7280"]; // same status colours as /admin

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <h3 className="mb-3 font-bold">Leads by Status</h3>
      <div className="w-full h-[300px]">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              outerRadius={110}
              label={(entry) => `${entry.name} (${entry.value})`}
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <ReTooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function WeeklyBar({ data }) {
  // X labels prettier: show like "Aug 5"
  const formatted = data.map((d) => {
    const dt = new Date(d.weekStart);
    const short = dt.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    return { ...d, label: short };
  });

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <h3 className="mb-3 font-bold">Leads per Week (Last 4 Weeks)</h3>
      <div className="w-full h-[300px]">
        <ResponsiveContainer>
          <BarChart data={formatted}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis allowDecimals={false} />
            <ReTooltip />
            <Bar dataKey="count" fill="#D6312F" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function LeadDashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        setErr(null);
        const res = await api.get(`/dashboard/summary`, { cache: "no-store" });
        if (!res.status === 200) {
          throw new Error(`Failed to load summary (${res.status})`);
        }
        setSummary(res.data);
      } catch (e) {
        setErr(e.message || "Failed to load");
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  const stats = useMemo(() => {
    if (!summary) {
      return { total: 0, new: 0, contacted: 0, qualified: 0, hot: 0 };
    }
    return summary.totals;
  }, [summary]);

  return (
    <div className="space-y-6">
      <div className="mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-black">Dashboard</h1>
          <p className="text-sm text-gray-500">How leads are doing across the pipeline.</p>
        </div>

        {loading && (
          <div className="bg-white p-6 rounded-xl border">
            Loading dashboard…
          </div>
        )}

        {err && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 mb-6">
            {err}
          </div>
        )}

        {!loading && !err && summary && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-6">
              <StatCard label="Total Leads" value={stats.total} />
              <StatCard label="New" value={stats.new} colorClasses="text-[#D6312F]" />
              <StatCard label="Contacted" value={stats.contacted} colorClasses="text-orange-600" />
              <StatCard label="Qualified" value={stats.qualified} colorClasses="text-green-600" />
              <StatCard label="Hot" value={stats.hot} colorClasses="text-[#D6312F]" />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <StatusPie data={summary.pie} />
              <WeeklyBar data={summary.weekly} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
