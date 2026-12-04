"use client";

import LegacyBridge from "@/components/LegacyBridge";
import { API_BASE } from "@/lib/api";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.tritorc.com").replace(/\/+$/, "");

// The settings manager for the website's calculators, inside the classic dashboard's login.
export default function CalculatorSettings() {
  const src = `/calculator-settings.html?api=${encodeURIComponent(API_BASE)}&site=${encodeURIComponent(SITE_URL)}`;
  return (
    <LegacyBridge>
      <iframe src={src} title="Calculator settings" className="block h-[calc(100vh-8rem)] min-h-[600px] w-full rounded-lg border border-gray-200 bg-white" />
    </LegacyBridge>
  );
}
