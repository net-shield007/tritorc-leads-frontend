"use client";

import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";
import LeadsView from "@/components/admin/LeadsView";

export default function AdminLeads() {
  return (
    <AdminShell>
      {/* LeadsView reads the filters from the URL, which Next needs inside a Suspense boundary */}
      <Suspense fallback={null}>
        <LeadsView />
      </Suspense>
    </AdminShell>
  );
}
