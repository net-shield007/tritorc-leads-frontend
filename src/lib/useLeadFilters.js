"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { isYmd, toApiRange } from "./adminDates";

// "open" is the id of a lead to open in the drawer (used by links from the map); it is not an API filter.
const KEYS = ["q", "status", "country", "campaign", "page_name", "from", "to", "replied", "sort", "order", "page", "limit", "open"];

// The leads filters live in the URL (?status=new&country=India), so a view can be bookmarked or shared.
export function useLeadFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();

  const filters = useMemo(() => {
    const out = {};
    KEYS.forEach((k) => {
      const v = search.get(k);
      if (v) out[k] = v;
    });
    // A malformed date in the URL is ignored instead of crashing the page.
    if (out.from && !isYmd(out.from)) delete out.from;
    if (out.to && !isYmd(out.to)) delete out.to;
    return out;
  }, [search]);

  // Changing any filter goes back to page 1 unless the page itself is being changed.
  const setFilters = useCallback(
    (patch) => {
      const next = new URLSearchParams(search.toString());
      Object.entries(patch).forEach(([k, v]) => {
        if (v === undefined || v === null || v === "") next.delete(k);
        else next.set(k, String(v));
      });
      if (!("page" in patch)) next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [search, router, pathname]
  );

  return { filters, setFilters };
}

// URL filters -> API query (local calendar days become exact instants).
export function toApiParams(filters) {
  const { from, to, ...rest } = filters;
  delete rest.open;
  return { ...rest, ...toApiRange(from, to) };
}
