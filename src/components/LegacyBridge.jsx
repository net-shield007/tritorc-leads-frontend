"use client";

import { useEffect, useMemo, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { AdminContext } from "@/components/admin/context";
import { getUser, setAuthTokenFromLegacy } from "@/lib/auth";

// The classic dashboard keeps its login under "access_token"; the Questionnaires and Calculators screens
// use "tritorc_token". Same backend, same token, so copy it across before the screen loads.
export default function LegacyBridge({ children }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  useEffect(() => {
    setAuthTokenFromLegacy();
    setUser(getUser());
    setReady(true);
  }, []);
  const value = useMemo(() => ({ user, refreshKey: 0 }), [user]);
  if (!ready) return null;
  return (
    <AdminContext.Provider value={value}>
      {children}
      <Toaster richColors position="top-right" />
    </AdminContext.Provider>
  );
}
