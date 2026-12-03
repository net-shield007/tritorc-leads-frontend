"use client";

import AdminShell from "@/components/admin/AdminShell";
import Overview from "@/components/admin/Overview";

export default function AdminHome() {
  return (
    <AdminShell>
      <Overview />
    </AdminShell>
  );
}
