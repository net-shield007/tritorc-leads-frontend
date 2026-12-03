"use client";

import { useContext, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowDownRight, ArrowUpRight, Clock, Flame, RefreshCw, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchPPCStats } from "@/lib/api";
import { ago, delta, fmtMinutes, presetRange, timeZone, toApiRange } from "@/lib/adminDates";
import { AdminContext } from "./context";
import DateRangePicker from "./DateRangePicker";
import { LeadsOverTimeChart, StatusDonut } from "./Charts";

function Card({ title, hint, children, className = "" }) {
  return (
    <section className={`rounded-xl border bg-white p-4 shadow-sm ${className}`}>
      <h2 className="font-bold">{title}</h2>
      {hint && <p className="mb-3 text-xs text-gray-500">{hint}</p>}
      {!hint && <div className="mb-3" />}
      {children}
    </section>
  );
}

function Kpi({ label, value, sub, change, href, icon: Icon }) {
  const body = (
    <div className="rounded-xl border bg-white p-4 shadow-sm transition-colors hover:border-red-200">
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{label}</span>
        <Icon className="h-4 w-4 text-gray-400" />
      </div>
      <p className="mt-1 text-3xl font-black">{value}</p>
      <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
        {change !== null && change !== undefined && (
          <span
            className={`inline-flex items-center font-semibold ${change >= 0 ? "text-green-700" : "text-red-600"}`}
            title="Compared with the previous period of the same length"
          >
            {change >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {Math.abs(change)}%
          </span>
        )}
        <span>{sub}</span>
      </p>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

// Ranked bars: the grey bar is all leads, the red part is the share that became Qualified or Hot.
function Ranked({ items, hrefFor, emptyText }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-gray-400">{emptyText}</p>;
  const max = Math.max(1, ...items.map((i) => i.total));
  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const good = item.qualified + item.hot;
        const href = hrefFor(item);
        const row = (
          <>
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="truncate font-medium" title={String(item.key)}>
                {item.key}
              </span>
              <span className="shrink-0 font-bold">{item.total}</span>
            </div>
            <div className="mt-1 h-2 rounded bg-gray-100" style={{ width: `${(item.total / max) * 100}%` }}>
              <div className="h-2 rounded bg-[#D6312F]" style={{ width: `${(good / item.total) * 100}%` }} />
            </div>
            <p className="mt-0.5 text-xs text-gray-400">{good} qualified or hot</p>
          </>
        );
        return (
          <li key={item.key}>
            {href ? (
              <Link href={href} className="block rounded px-1 py-0.5 hover:bg-red-50/50">
                {row}
              </Link>
            ) : (
              <div className="px-1 py-0.5">{row}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function Overview() {
  const { refreshKey } = useContext(AdminContext);
  const [range, setRange] = useState(() => presetRange("30d"));
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    fetchPPCStats({ ...toApiRange(range.from, range.to), tz: timeZone() }, { signal: controller.signal })
      .then(setStats)
      .catch((err) => {
        if (err && err.code === "ERR_CANCELED") return;
        setError(err?.response?.data?.error || err.message || "Could not load the numbers");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [range.from, range.to, refreshKey, retry]);

  const dayLink = (extra) => `/admin/leads?${new URLSearchParams({ ...extra, from: range.from, to: range.to })}`;
  const filterLink = (param) => (item) =>
    item.key === "Unknown" || item.key === "(none)" ? null : dayLink({ [param]: item.key });

  const t = stats && stats.totals;
  const good = t ? t.byStatus.qualified + t.byStatus.hot : 0;
  const oldest = stats && stats.attention.oldest[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black">Overview</h1>
          <p className="text-sm text-gray-500">How leads are doing, and what needs a reply.</p>
        </div>
        <DateRangePicker from={range.from} to={range.to} onChange={setRange} />
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" /> {error}
          </span>
          <button onClick={() => setRetry((n) => n + 1)} className="inline-flex items-center gap-1 font-semibold hover:underline">
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      )}

      {!stats ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className={`space-y-6 transition-opacity ${loading ? "opacity-60" : ""}`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi
              label="Leads in this period"
              value={t.total}
              change={delta(t.total, t.previousTotal)}
              sub={`${t.previousTotal} in the period before`}
              icon={Users}
              href={dayLink({})}
            />
            <Kpi
              label="Waiting for a first reply"
              value={stats.attention.newTotal}
              sub={oldest ? `oldest from ${ago(oldest.created_at)}` : "all caught up"}
              icon={Clock}
              href="/admin/leads?status=new&sort=created_at&order=asc"
            />
            <Kpi
              label="Qualified or hot"
              value={good}
              sub={t.total ? `${Math.round((good / t.total) * 100)}% of leads` : "no leads yet"}
              icon={Flame}
              href={dayLink({ status: "qualified,hot" })}
            />
            <Kpi
              label="Median first response"
              value={stats.response ? fmtMinutes(stats.response.medianMinutes) : "—"}
              sub={
                stats.response
                  ? stats.response.measured
                    ? `${stats.response.measured} leads measured`
                    : "no replies recorded yet"
                  : "needs the latest database update"
              }
              icon={Clock}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card title="Leads per day" className="lg:col-span-2">
              <LeadsOverTimeChart data={stats.daily} />
            </Card>
            <Card title="By status">
              <StatusDonut byStatus={t.byStatus} />
              {t.spam > 0 && <p className="mt-2 text-xs text-gray-400">{t.spam} marked as spam are not counted.</p>}
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card title="Top campaigns" hint="Red = share that became Qualified or Hot">
              <Ranked items={stats.byCampaign} hrefFor={filterLink("campaign")} emptyText="No campaign data yet" />
            </Card>
            <Card title="Top countries" hint="Where leads come from">
              <Ranked items={stats.byCountry} hrefFor={filterLink("country")} emptyText="No country data yet" />
            </Card>
            <Card title="Top landing pages" hint="Pages that produced leads">
              <Ranked items={stats.byPage} hrefFor={filterLink("page_name")} emptyText="No page data yet" />
            </Card>
          </div>

          <Card title="Needs attention" hint="The oldest leads still marked New">
            {stats.attention.oldest.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-400">Nothing waiting. Nice work.</p>
            ) : (
              <ul className="divide-y">
                {stats.attention.oldest.map((l) => {
                  const hours = (Date.now() - new Date(l.created_at).getTime()) / 3600000;
                  return (
                    <li key={l.id}>
                      <Link
                        href={`/admin/leads?${new URLSearchParams({ q: l.email })}`}
                        className="flex items-center justify-between gap-3 py-2 text-sm hover:bg-gray-50"
                      >
                        <span className="min-w-0">
                          <span className="font-semibold">{l.name}</span>
                          <span className="ml-2 text-gray-500">{[l.country_name, l.campaign_id].filter(Boolean).join(" · ")}</span>
                        </span>
                        <span className={`shrink-0 text-xs font-semibold ${hours > 24 ? "text-red-600" : "text-gray-500"}`}>
                          {ago(l.created_at)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <p className="text-xs text-gray-400">
            Response times count replies sent and status changes made in this dashboard, not emails sent from a mail app.
          </p>
        </div>
      )}
    </div>
  );
}
