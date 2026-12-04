"use client";

import { useState } from "react";
import { format, parse } from "date-fns";
import { CalendarDays } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { presetRange } from "@/lib/adminDates";

const PRESETS = [
  ["today", "Today"],
  ["week", "This week"],
  ["month", "This month"],
  ["7d", "Last 7 days"],
  ["30d", "Last 30 days"],
  ["90d", "Last 90 days"],
];

const toDate = (s) => (s ? parse(s, "yyyy-MM-dd", new Date()) : undefined);
const toStr = (d) => format(d, "yyyy-MM-dd");

// Range of calendar days ("2026-11-05"). With allowClear the range can be removed (all time).
export default function DateRangePicker({ from, to, onChange, allowClear = false }) {
  const [open, setOpen] = useState(false);

  const preset = PRESETS.find(([key]) => {
    const r = presetRange(key);
    return r.from === from && r.to === to;
  });
  const label = preset
    ? preset[1]
    : from
    ? `${format(toDate(from), "d MMM")} – ${format(toDate(to || from), "d MMM yyyy")}`
    : "All time";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="inline-flex h-9 items-center gap-2 rounded-lg border bg-white px-3 text-sm font-medium hover:bg-gray-50">
          <CalendarDays className="h-4 w-4 text-gray-500" />
          {label}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <div className="flex flex-col sm:flex-row">
          <div className="flex gap-1 border-b p-2 sm:w-40 sm:flex-col sm:border-b-0 sm:border-r">
            {PRESETS.map(([key, text]) => (
              <button
                key={key}
                onClick={() => {
                  onChange(presetRange(key));
                  setOpen(false);
                }}
                className="rounded-md px-3 py-1.5 text-left text-sm hover:bg-gray-100"
              >
                {text}
              </button>
            ))}
            {allowClear && (
              <button
                onClick={() => {
                  onChange({ from: "", to: "" });
                  setOpen(false);
                }}
                className="rounded-md px-3 py-1.5 text-left text-sm text-gray-500 hover:bg-gray-100"
              >
                All time
              </button>
            )}
          </div>
          <Calendar
            mode="range"
            numberOfMonths={1}
            selected={from ? { from: toDate(from), to: toDate(to || from) } : undefined}
            onSelect={(range) => {
              if (!range || !range.from) return;
              onChange({ from: toStr(range.from), to: toStr(range.to || range.from) });
              if (range.to && range.to.getTime() !== range.from.getTime()) setOpen(false);
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
