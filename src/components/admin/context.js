"use client";

import { createContext } from "react";

// Shared by the dashboard screens: who is logged in.
export const AdminContext = createContext({
  user: null,
  refreshKey: 0, // stays 0; lists reload through their own filters
});
