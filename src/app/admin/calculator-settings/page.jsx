"use client";

import AdminShell from "@/components/admin/AdminShell";

// The staff settings manager for the website's calculators (a standalone page, shown full width under the
// dashboard bar). It runs in its demo mode until the backend serves the /api/admin settings endpoints.
export default function AdminCalculatorSettings() {
  return (
    <AdminShell wide>
      <iframe
        src="/calculator-settings.html"
        title="Calculator settings"
        className="block h-[calc(100vh-3.5rem)] w-full border-0"
      />
    </AdminShell>
  );
}
