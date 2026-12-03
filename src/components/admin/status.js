// Lead statuses, in pipeline order, with the colours used everywhere in the dashboard.
// (Class names live here, under components/, so Tailwind picks them up.)
export const STATUSES = [
  { value: "new", label: "New", badge: "bg-blue-100 text-blue-700 border-blue-200", color: "#2563eb" },
  { value: "contacted", label: "Contacted", badge: "bg-amber-100 text-amber-800 border-amber-200", color: "#d97706" },
  { value: "qualified", label: "Qualified", badge: "bg-violet-100 text-violet-700 border-violet-200", color: "#7c3aed" },
  { value: "hot", label: "Hot", badge: "bg-orange-100 text-orange-700 border-orange-200", color: "#ea580c" },
  { value: "closed", label: "Closed", badge: "bg-gray-100 text-gray-600 border-gray-200", color: "#6b7280" },
  { value: "spam", label: "Spam", badge: "bg-slate-100 text-slate-400 border-slate-200 line-through", color: "#94a3b8" },
];

export function statusInfo(status) {
  const key = String(status || "").toLowerCase();
  return STATUSES.find((s) => s.value === key) || STATUSES[0];
}
