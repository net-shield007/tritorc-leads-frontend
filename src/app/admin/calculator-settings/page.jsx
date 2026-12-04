"use client";

import AdminShell from "@/components/admin/AdminShell";
import { API_BASE } from "@/lib/api";

// Where the calculators live, so "Preview" can open the real page with the unpublished settings.
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.tritorc.com").replace(/\/+$/, "");

// The staff settings manager for the website's calculators. It runs inside this dashboard's login: the page
// reads the same token and talks to the backend at `api`. Publishing there changes the live calculators.
export default function AdminCalculatorSettings() {
  const src = `/calculator-settings.html?api=${encodeURIComponent(API_BASE)}&site=${encodeURIComponent(SITE_URL)}`;
  return (
    <AdminShell wide>
      <iframe src={src} title="Calculator settings" className="block h-[calc(100vh-3.5rem)] w-full border-0" />
    </AdminShell>
  );
}
