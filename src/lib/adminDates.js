import { addDays, format, formatDistanceToNowStrict, startOfDay, startOfMonth, startOfWeek, subDays } from "date-fns";

const ymd = (d) => format(d, "yyyy-MM-dd");

// True for a real calendar day written "2026-11-05". URLs can be edited or shared by hand, so
// anything else ("abc", "2026-13-45") must never reach date code that throws on invalid dates.
export function isYmd(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

// Date-range shortcuts, as local calendar days ("2026-11-05").
//  today / week / month are calendar periods up to today (the week starts on Monday);
//  7d / 30d / 90d are rolling windows ending today.
export function presetRange(key) {
  const today = startOfDay(new Date());
  if (key === "week") return { from: ymd(startOfWeek(today, { weekStartsOn: 1 })), to: ymd(today) };
  if (key === "month") return { from: ymd(startOfMonth(today)), to: ymd(today) };
  const days = { today: 0, "7d": 6, "30d": 29, "90d": 89 }[key];
  return { from: ymd(subDays(today, days ?? 29)), to: ymd(today) };
}

// Local calendar days -> the instants the API expects (start of the first day, start of the day
// after the last), so "today" means today in the viewer's own time zone.
export function toApiRange(from, to) {
  const out = {};
  const parse = (s) => s.split("-").map(Number);
  if (from && isYmd(from)) {
    const [y, m, d] = parse(from);
    out.from = new Date(y, m - 1, d).toISOString();
  }
  if (to && isYmd(to)) {
    const [y, m, d] = parse(to);
    out.to = addDays(new Date(y, m - 1, d), 1).toISOString();
  }
  return out;
}

export const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export const ago = (value) => formatDistanceToNowStrict(new Date(value), { addSuffix: true });

export const fullDate = (value) => format(new Date(value), "d MMM yyyy, HH:mm");

// 75 -> "1 min 15 s", 4000 -> "1 h 6 m"
export function fmtSeconds(s) {
  if (s === null || s === undefined) return "—";
  if (s < 60) return `${s} s`;
  if (s < 3600) return `${Math.floor(s / 60)} min ${s % 60} s`;
  return `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} m`;
}

export function fmtMinutes(m) {
  if (m === null || m === undefined) return "—";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return m % 60 ? `${h} h ${m % 60} m` : `${h} h`;
  return `${Math.floor(h / 24)} d ${h % 24} h`;
}

// Percentage change between two counts; null when there is nothing to compare with.
export function delta(current, previous) {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 100);
}
