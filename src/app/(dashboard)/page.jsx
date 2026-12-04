"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardView from "@/components/leads/DashboardView";

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};
// from/to (inclusive, local dates) for a range key; none for all time.
function rangeParams(key) {
  const today = new Date();
  if (key === "today") return { from: ymd(today), to: ymd(today) };
  if (key === "7d") return { from: ymd(daysAgo(6)), to: ymd(today) };
  if (key === "30d") return { from: ymd(daysAgo(29)), to: ymd(today) };
  if (key === "90d") return { from: ymd(daysAgo(89)), to: ymd(today) };
  if (key === "month") return { from: ymd(new Date(today.getFullYear(), today.getMonth(), 1)), to: ymd(today) };
  return {};
}

export default function LeadDashboard() {
  const [range, setRange] = useState("30d");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    api
      .get("/dashboard/summary", { params: rangeParams(range) })
      .then((res) => alive && setSummary(res.data))
      .catch((e) => alive && setError(e?.response?.data?.error || e.message || "Failed to load"))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [range]);

  if (error) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  }
  if (!summary) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black">Dashboard</h1>
          <p className="text-sm text-gray-500">How leads are doing, and what needs a reply.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }
  return <DashboardView summary={summary} range={range} onRangeChange={setRange} loading={loading} />;
}
