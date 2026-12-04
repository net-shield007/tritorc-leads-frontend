"use client";

import { useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { Download, Loader2, Paperclip, Search, Trash2, X } from "lucide-react";
import { deleteQuestionnaire, downloadQuestionnaireFile, fetchQuestionnaire, fetchQuestionnaires } from "@/lib/api";
import { canEdit } from "@/lib/auth";
import { ago, fullDate } from "@/lib/adminDates";
import { QUESTIONNAIRE_FIELDS } from "@/lib/questionnaireFields";
import { AdminContext } from "./context";

const PAGE = 25;
const TABS = [
  { key: "", label: "All" },
  { key: "hot-tap", label: "Hot tap" },
  { key: "pipe-freezing", label: "Pipe freezing" },
];

const errorText = (err, fallback) => err?.response?.data?.error || fallback;

// "mainNominalSize" -> "Main nominal size"
const label = (key) => {
  const spaced = key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};
const size = (bytes) => (bytes < 1048576 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1048576).toFixed(1)} MB`);

// Questionnaires filled in on the website: a list to search and filter, and a side panel with every answer
// and the attached drawings. Viewers can read and download; editors and admins can also delete.
export default function QuestionnairesView() {
  const { user } = useContext(AdminContext);
  const editor = canEdit(user?.role);

  const [type, setType] = useState("");
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState(null); // { total, items }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);

  // Search runs shortly after typing stops.
  useEffect(() => {
    const id = setTimeout(() => {
      setQ(text.trim());
      setOffset(0);
    }, 350);
    return () => clearTimeout(id);
  }, [text]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await fetchQuestionnaires({ questionnaire: type, q, limit: PAGE, offset }));
    } catch (err) {
      const code = err?.response?.status;
      if (code !== 401 && code !== 469) setError(errorText(err, "Could not load the questionnaires."));
    } finally {
      setLoading(false);
    }
  }, [type, q, offset]);

  useEffect(() => {
    load();
  }, [load]);

  const total = data?.total ?? 0;
  const items = data?.items ?? [];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-xl font-bold">Questionnaires</h1>
        <div className="flex rounded-lg border bg-white p-0.5" role="tablist" aria-label="Questionnaire type">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={type === t.key}
              onClick={() => { setType(t.key); setOffset(0); }}
              className={`rounded-md px-3 py-1 text-sm font-semibold ${type === t.key ? "bg-red-50 text-[#D6312F]" : "text-gray-600 hover:bg-gray-100"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <label className="relative">
          <span className="sr-only">Search company, contact or email</span>
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search company, contact, email"
            className="h-9 w-64 rounded-lg border bg-white pl-8 pr-2 text-sm"
          />
        </label>
      </div>

      {error && (
        <div role="alert" className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
          <button onClick={load} className="font-semibold underline">Try again</button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-2.5">Received</th>
              <th className="px-4 py-2.5">Questionnaire</th>
              <th className="px-4 py-2.5">Company</th>
              <th className="px-4 py-2.5">Contact</th>
              <th className="px-4 py-2.5">Email</th>
              <th className="px-4 py-2.5">Files</th>
            </tr>
          </thead>
          <tbody>
            {loading && !data && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-500"><Loader2 className="mx-auto h-5 w-5 animate-spin" /></td></tr>
            )}
            {!loading && !error && items.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-500">No questionnaires yet.</td></tr>
            )}
            {items.map((r) => (
              <tr key={r.id} onClick={() => setOpenId(r.id)} className="cursor-pointer border-b last:border-0 hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-2.5" title={fullDate(r.created_at)}>{ago(r.created_at)}</td>
                <td className="px-4 py-2.5">{r.title}</td>
                <td className="px-4 py-2.5 font-semibold">
                  <button className="text-left hover:text-[#D6312F]" onClick={(e) => { e.stopPropagation(); setOpenId(r.id); }}>{r.company}</button>
                </td>
                <td className="px-4 py-2.5">{r.contact_name || "-"}</td>
                <td className="px-4 py-2.5">{r.email || "-"}</td>
                <td className="px-4 py-2.5">
                  {r.attachment_count > 0 ? (
                    <span className="inline-flex items-center gap-1"><Paperclip className="h-3.5 w-3.5" />{r.attachment_count}</span>
                  ) : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
        <span>{total ? `${offset + 1}-${Math.min(offset + PAGE, total)} of ${total}` : ""}</span>
        <div className="flex gap-2">
          <button disabled={offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - PAGE))} className="rounded-lg border bg-white px-3 py-1 font-semibold disabled:opacity-40">Previous</button>
          <button disabled={offset + PAGE >= total || loading} onClick={() => setOffset(offset + PAGE)} className="rounded-lg border bg-white px-3 py-1 font-semibold disabled:opacity-40">Next</button>
        </div>
      </div>

      {openId && (
        <Detail
          id={openId}
          editor={editor}
          onClose={() => setOpenId(null)}
          onDeleted={() => { setOpenId(null); load(); }}
        />
      )}
    </div>
  );
}

function Detail({ id, editor, onClose, onDeleted }) {
  const [row, setRow] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    setRow(null);
    setError("");
    fetchQuestionnaire(id)
      .then((r) => live && setRow(r))
      .catch((err) => live && setError(errorText(err, "Could not open this questionnaire.")));
    return () => { live = false; };
  }, [id]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const remove = async () => {
    if (!window.confirm(`Delete the questionnaire from ${row.company}? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await deleteQuestionnaire(id);
      toast.success("Deleted.");
      onDeleted();
    } catch (err) {
      toast.error(errorText(err, "Could not delete it."));
      setBusy(false);
    }
  };

  const download = async (file) => {
    try {
      await downloadQuestionnaireFile(id, file);
    } catch (err) {
      toast.error(errorText(err, "Could not download the file."));
    }
  };

  // Every question in the form's own order, blank ones included; answers the list does not know come last.
  const answers = row?.answers || {};
  const known = new Set();
  const groups = (QUESTIONNAIRE_FIELDS[row?.questionnaire] || []).map((section) => ({
    title: section.title,
    rows: section.fields.map((f) => {
      known.add(f.key);
      return [f.label, answers[f.key]];
    }),
  }));
  const other = Object.entries(answers).filter(([key]) => !known.has(key)).map(([key, value]) => [label(key), value]);
  if (other.length) groups.push({ title: "Other answers", rows: other });

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Questionnaire details">
      <button className="absolute inset-0 bg-black/30" aria-label="Close" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-xl">
        <div className="flex items-start gap-3 border-b px-5 py-4">
          <div className="mr-auto">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{row?.title || "Questionnaire"}</p>
            <h2 className="text-lg font-bold">{row?.company || ""}</h2>
            {row && <p className="text-sm text-gray-500" title={fullDate(row.created_at)}>Received {ago(row.created_at)}</p>}
          </div>
          {editor && row && (
            <button onClick={remove} disabled={busy} aria-label="Delete" title="Delete" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-[#D6312F]">
              <Trash2 className="h-5 w-5" />
            </button>
          )}
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {!row && !error && <Loader2 className="mx-auto mt-10 h-5 w-5 animate-spin text-gray-400" />}

          {row && row.attachments?.length > 0 && (
            <section className="mb-5">
              <h3 className="mb-2 text-sm font-bold">Attached files</h3>
              <ul className="space-y-1.5">
                {row.attachments.map((f) => (
                  <li key={f.id}>
                    <button onClick={() => download(f)} className="flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm hover:border-[#D6312F]">
                      <Download className="h-4 w-4 shrink-0 text-gray-500" />
                      <span className="mr-auto truncate">{f.file_name}</span>
                      <span className="text-xs text-gray-500">{size(f.size_bytes)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {row && (
            groups.map((group) => (
              <section key={group.title} className="mb-5">
                <h3 className="mb-2 text-sm font-bold">{group.title}</h3>
                <dl className="divide-y rounded-lg border text-sm">
                  {group.rows.map(([name, value]) => (
                    <div key={name} className="grid grid-cols-5 gap-3 px-3 py-2">
                      <dt className="col-span-2 text-gray-500">{name}</dt>
                      <dd className={`col-span-3 whitespace-pre-wrap break-words ${value ? "" : "text-gray-300"}`}>{value || "-"}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
