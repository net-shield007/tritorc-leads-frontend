"use client";

import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertCircle, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { downloadPPCExport, fetchPPC, fetchPPCFacets, updatePPCStatus } from "@/lib/api";
import { canEdit } from "@/lib/auth";
import { toApiParams, useLeadFilters } from "@/lib/useLeadFilters";
import { AdminContext } from "./context";
import LeadDrawer from "./LeadDrawer";
import LeadsTable from "./LeadsTable";
import LeadsToolbar from "./LeadsToolbar";

const PAGE_SIZES = [10, 25, 50, 100];
const DEFAULT_LIMIT = 25;
const EMPTY = { data: [], pagination: { total: 0, page: 1, limit: DEFAULT_LIMIT, totalPages: 1 } };

export default function LeadsView() {
  const { user, refreshKey } = useContext(AdminContext);
  const { filters, setFilters } = useLeadFilters();
  const [result, setResult] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [facets, setFacets] = useState({ countries: [], campaigns: [], pages: [] });
  const [selectedId, setSelectedId] = useState(null);
  const [snapshot, setSnapshot] = useState(null); // keeps the open lead if it leaves the current page
  const [exporting, setExporting] = useState(false);

  const editable = canEdit(user && user.role);
  // "open" only picks a lead for the drawer; it is not an API filter, so changing it must not reload the list.
  const filtersKey = JSON.stringify({ ...filters, open: undefined });

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    fetchPPC({ limit: DEFAULT_LIMIT, ...toApiParams(filters) }, { signal: controller.signal })
      .then((res) => setResult(res))
      .catch((err) => {
        if (err && err.code === "ERR_CANCELED") return;
        setError(err?.response?.data?.error || err.message || "Could not load leads");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey, refreshKey, retry]);

  useEffect(() => {
    fetchPPCFacets()
      .then(setFacets)
      .catch(() => {});
  }, [refreshKey]);

  const patchLead = useCallback((id, patch) => {
    setResult((r) => ({ ...r, data: r.data.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));
    setSnapshot((s) => (s && s.id === id ? { ...s, ...patch } : s));
  }, []);

  const changeStatus = async (id, status) => {
    const previous = result.data.find((l) => l.id === id) || snapshot;
    patchLead(id, { status });
    try {
      await updatePPCStatus(id, status);
      toast.success(`Marked as ${status}`);
    } catch (err) {
      patchLead(id, { status: previous ? previous.status : "new" });
      if (![401, 469].includes(err?.response?.status)) toast.error(err?.response?.data?.error || "Could not change the status");
    }
  };

  const onReplied = (id, template, status) => {
    const lead = result.data.find((l) => l.id === id) || snapshot;
    patchLead(id, {
      status: status || (lead && lead.status),
      replies: [...((lead && lead.replies) || []), { template, sent_at: new Date().toISOString() }],
    });
  };

  const onSort = (column) => {
    const same = filters.sort === column || (!filters.sort && column === "created_at");
    const order = same ? ((filters.order || "desc") === "asc" ? "desc" : "asc") : column === "created_at" ? "desc" : "asc";
    setFilters({ sort: column, order });
  };

  const onExport = async () => {
    setExporting(true);
    try {
      const { page, limit, ...rest } = filters; // the export is the whole filtered list, not one page
      await downloadPPCExport(toApiParams(rest));
      toast.success("Export downloaded");
    } catch (err) {
      toast.error(err?.response?.status === 403 ? "Your role cannot export leads." : "Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const open = (lead) => {
    setSelectedId(lead.id);
    setSnapshot(lead);
  };
  const selected = result.data.find((l) => l.id === selectedId) || (selectedId ? snapshot : null);

  // A link such as /admin/leads?q=a@b.com&open=42 (from the map) opens that lead's drawer once it is listed.
  // (Each link opens its lead once, so closing the drawer is never undone while the URL catches up.)
  const openedFor = useRef(null);
  useEffect(() => {
    if (!filters.open) {
      openedFor.current = null;
      return;
    }
    if (openedFor.current === filters.open) return;
    const lead = result.data.find((l) => String(l.id) === filters.open);
    if (lead) {
      openedFor.current = filters.open;
      setSelectedId(lead.id);
      setSnapshot(lead);
    }
  }, [filters.open, result.data]);

  const { total, page, limit, totalPages } = result.pagination;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black">Leads</h1>
        <p className="text-sm text-gray-500">Every PPC enquiry. Click a lead to read it and reply.</p>
      </div>

      <LeadsToolbar
        filters={filters}
        setFilters={setFilters}
        facets={facets}
        canExport={editable}
        onExport={onExport}
        exporting={exporting}
      />

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" /> {error}
          </span>
          <button onClick={() => setRetry((n) => n + 1)} className="inline-flex items-center gap-1 font-semibold hover:underline">
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      )}

      <LeadsTable
        leads={result.data}
        loading={loading}
        sort={filters.sort || "created_at"}
        order={filters.order || "desc"}
        onSort={onSort}
        onOpen={open}
        selectedId={selectedId}
      />

      <div className="flex flex-col items-center justify-between gap-3 text-sm text-gray-600 sm:flex-row">
        <p>{total > 0 ? `Showing ${from}–${to} of ${total}` : "No leads"}</p>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2">
            Per page
            <select
              value={filters.limit || DEFAULT_LIMIT}
              onChange={(e) => setFilters({ limit: e.target.value })}
              className="h-8 rounded-lg border bg-white px-2"
            >
              {PAGE_SIZES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-center gap-1">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setFilters({ page: page - 1 })}
              aria-label="Previous page"
              className="rounded-lg border bg-white p-1.5 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages || loading}
              onClick={() => setFilters({ page: page + 1 })}
              aria-label="Next page"
              className="rounded-lg border bg-white p-1.5 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <LeadDrawer
        lead={selected}
        canEdit={editable}
        onClose={() => {
          setSelectedId(null);
          if (filters.open) setFilters({ open: "", page: filters.page });
        }}
        onStatusChange={changeStatus}
        onReplied={onReplied}
      />
    </div>
  );
}
