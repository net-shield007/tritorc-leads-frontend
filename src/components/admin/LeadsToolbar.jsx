"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Search, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { presetRange } from "@/lib/adminDates";
import DateRangePicker from "./DateRangePicker";
import { STATUSES } from "./status";

const TABS = [
  { key: "all", label: "All", patch: { status: "", replied: "" } },
  { key: "new", label: "New", patch: { status: "new", replied: "" } },
  { key: "needs", label: "Needs reply", patch: { status: "new", replied: "no" } },
  { key: "hot", label: "Hot", patch: { status: "hot", replied: "" } },
  { key: "qualified", label: "Qualified", patch: { status: "qualified", replied: "" } },
];

// Ready-made periods; clicking the active one clears it (all time).
const PERIODS = [
  ["today", "Today"],
  ["week", "This week"],
  ["month", "This month"],
];

const FILTER_KEYS =["q", "status", "country", "campaign", "page_name", "from", "to", "replied"];

const selectClass = "h-9 max-w-[11rem] rounded-lg border bg-white px-2 text-sm";

export default function LeadsToolbar({ filters, setFilters, facets, canExport, onExport, exporting }) {
  const [text, setText] = useState(filters.q || "");
  const selectedStatuses = (filters.status || "").split(",").filter(Boolean);

  // Search runs shortly after typing stops.
  // `pushed` is the last search this box put into the URL. When the URL later shows that same value it is
  // only our own update coming back, and must not overwrite what has been typed since.
  const pushed = useRef(filters.q || "");
  useEffect(() => {
    const id = setTimeout(() => {
      const next = text.trim();
      if ((filters.q || "") !== next) {
        pushed.current = next;
        setFilters({ q: next });
      }
    }, 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  useEffect(() => {
    const q = filters.q || "";
    if (q === pushed.current) return; // our own update
    pushed.current = q; // changed from elsewhere (Clear filters, a link, back button)
    setText(q);
  }, [filters.q]);

  const activeTab = TABS.find((t) => (filters.status || "") === t.patch.status && (filters.replied || "") === t.patch.replied);
  const hasFilters = FILTER_KEYS.some((k) => filters[k]);

  const toggleStatus = (value) => {
    const next = selectedStatuses.includes(value) ? selectedStatuses.filter((s) => s !== value) : [...selectedStatuses, value];
    setFilters({ status: next.join(",") });
  };

  const facetSelect = (key, label, items) => (
    <select
      aria-label={label}
      value={filters[key] || ""}
      onChange={(e) => setFilters({ [key]: e.target.value })}
      className={selectClass}
    >
      <option value="">{label}</option>
      {items.map((i) => (
        <option key={i.value} value={i.value}>
          {i.value} ({i.count})
        </option>
      ))}
    </select>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search name, email, company, phone or message"
            aria-label="Search leads"
            className="h-10 w-full rounded-lg border bg-white pl-9 pr-9 text-sm"
          />
          {text && (
            <button
              onClick={() => setText("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {canExport && (
          <button
            onClick={onExport}
            disabled={exporting}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border bg-white px-4 text-sm font-semibold hover:bg-gray-50 disabled:opacity-60"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Export CSV
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1" role="tablist" aria-label="Quick views">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeTab && activeTab.key === tab.key}
            onClick={() => setFilters(tab.patch)}
            className={`rounded-full px-3 py-1 text-sm font-semibold transition-colors ${
              activeTab && activeTab.key === tab.key ? "bg-[#D6312F] text-white" : "bg-white text-gray-600 border hover:bg-gray-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <button className="inline-flex h-9 items-center gap-1 rounded-lg border bg-white px-3 text-sm">
              Status{selectedStatuses.length > 0 && <span className="font-bold text-[#D6312F]"> · {selectedStatuses.length}</span>}
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-48 p-2">
            {STATUSES.map((s) => (
              <label key={s.value} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-gray-50">
                <input type="checkbox" checked={selectedStatuses.includes(s.value)} onChange={() => toggleStatus(s.value)} />
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                {s.label}
              </label>
            ))}
            <p className="mt-1 px-2 text-xs text-gray-400">Spam is hidden unless ticked.</p>
          </PopoverContent>
        </Popover>

        {facetSelect("country", "All countries", facets.countries)}
        {facetSelect("campaign", "All campaigns", facets.campaigns)}
        {facetSelect("page_name", "All pages", facets.pages)}

        <select
          aria-label="Reply status"
          value={filters.replied || ""}
          onChange={(e) => setFilters({ replied: e.target.value })}
          className={selectClass}
        >
          <option value="">Replied or not</option>
          <option value="yes">Replied</option>
          <option value="no">Not replied</option>
        </select>

        <div className="inline-flex overflow-hidden rounded-lg border bg-white" role="group" aria-label="Period">
          {PERIODS.map(([key, label]) => {
            const range = presetRange(key);
            const active = filters.from === range.from && filters.to === range.to;
            return (
              <button
                key={key}
                aria-pressed={active}
                onClick={() => setFilters(active ? { from: "", to: "" } : range)}
                className={`h-9 border-r px-3 text-sm font-semibold last:border-r-0 ${
                  active ? "bg-[#D6312F] text-white" : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <DateRangePicker
          allowClear
          from={filters.from}
          to={filters.to}
          onChange={({ from, to }) => setFilters({ from, to })}
        />

        {hasFilters && (
          <button
            onClick={() => setFilters(Object.fromEntries(FILTER_KEYS.map((k) => [k, ""])))}
            className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-[#D6312F] hover:bg-red-50"
          >
            <X className="h-4 w-4" /> Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
