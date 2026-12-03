"use client";

import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";
import MapView from "@/components/admin/MapView";

export default function AdminMap() {
  return (
    <AdminShell>
      {/* MapView reads the filters from the URL, which Next needs inside a Suspense boundary */}
      <Suspense fallback={null}>
        <MapView />
      </Suspense>
    </AdminShell>
  );
}
