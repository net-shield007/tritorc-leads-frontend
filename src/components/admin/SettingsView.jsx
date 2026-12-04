"use client";

import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Loader2, RotateCcw, Save } from "lucide-react";
import * as adminTemplates from "@/lib/api";
import { canEdit, canManageTemplates } from "@/lib/auth";
import { ago } from "@/lib/adminDates";
import { AdminContext } from "./context";
import MailPreview from "./MailPreview";

const PLACEHOLDER_HELP = {
  greeting: 'Dear <name>, (or "Hello," without a name)',
  name: "the lead's name",
  company: "the lead's company",
  quote: 'what the lead wrote, under "Your message:"',
};

const errorText = (err, fallback) => err?.response?.data?.error || fallback;

// Settings: the mails sent from the lead drawer. Pick a template, change the subject and message, see the
// mail as the lead will get it, and save. Only admin and superadmin can change them.
// The old dashboard reuses this screen with its own login: role (the logged-in role), client (fetchTemplates,
// previewTemplate, saveTemplate, resetTemplate), notify ({ success, error }) and embedded (no <main> of its own).
export default function SettingsView({ role: roleProp, client = adminTemplates, notify = toast, embedded = false }) {
  const { user } = useContext(AdminContext);
  const role = roleProp || user?.role;
  const { fetchTemplates, previewTemplate, resetTemplate, saveTemplate } = client;
  const Page = embedded ? "div" : "main";
  const pageClass = embedded ? "" : "mx-auto max-w-7xl px-4 py-6";
  const canSave = canManageTemplates(role);

  const [meta, setMeta] = useState(null); // { from, placeholders, editable }
  const [templates, setTemplates] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState({ subject: "", body: "" });
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const bodyRef = useRef(null);

  const load = async () => {
    setLoadError("");
    try {
      const res = await fetchTemplates();
      setMeta({ from: res.from, placeholders: res.placeholders, editable: res.editable });
      setTemplates(res.data);
      setSelected((current) => current || res.data[0]?.template || null);
    } catch (err) {
      const code = err?.response?.status;
      if (code === 401 || code === 469) return;
      setLoadError(errorText(err, "Could not load the templates."));
    }
  };

  const allowed = canEdit(role); // viewers have no Settings page (the tab is hidden; this covers a typed URL)

  useEffect(() => {
    if (allowed) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed]);

  const current = useMemo(() => templates.find((t) => t.template === selected) || null, [templates, selected]);

  // Switching template loads its saved wording into the editor.
  useEffect(() => {
    if (current) setDraft({ subject: current.subject, body: current.body });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, current?.updated_at, current?.is_custom]);

  const dirty = !!current && (draft.subject !== current.subject || draft.body !== current.body);
  const matchesDefault = !!current && draft.subject === current.default_subject && draft.body === current.default_body;

  // Live preview of what is typed, a moment after typing stops.
  useEffect(() => {
    if (!current) return undefined;
    const controller = new AbortController();
    setPreviewing(true);
    const timer = setTimeout(async () => {
      try {
        const res = await previewTemplate(current.template, draft, { signal: controller.signal });
        setPreview(res);
        setPreviewError("");
      } catch (err) {
        if (controller.signal.aborted || err?.code === "ERR_CANCELED") return;
        setPreviewError(errorText(err, "Could not build the preview."));
      } finally {
        if (!controller.signal.aborted) setPreviewing(false);
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [current?.template, draft.subject, draft.body]); // eslint-disable-line react-hooks/exhaustive-deps

  const replaceTemplate = (updated) => setTemplates((list) => list.map((t) => (t.template === updated.template ? updated : t)));

  const save = async () => {
    setBusy(true);
    try {
      const updated = await saveTemplate(current.template, draft);
      replaceTemplate(updated);
      notify.success("Saved. New replies use this wording.");
    } catch (err) {
      const code = err?.response?.status;
      if (code === 401 || code === 469) return;
      notify.error(errorText(err, "Could not save. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const resetToDefault = async () => {
    if (!window.confirm("Go back to the original wording for this template? Your saved changes will be lost.")) return;
    setBusy(true);
    try {
      const updated = await resetTemplate(current.template);
      replaceTemplate(updated);
      setDraft({ subject: updated.subject, body: updated.body });
      notify.success("Back to the original wording.");
    } catch (err) {
      const code = err?.response?.status;
      if (code === 401 || code === 469) return;
      notify.error(errorText(err, "Could not reset. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  // Puts a placeholder at the cursor in the message.
  const insert = (key) => {
    const el = bodyRef.current;
    const token = `{{${key}}}`;
    if (!el) return setDraft((d) => ({ ...d, body: `${d.body}${token}` }));
    const start = el.selectionStart ?? draft.body.length;
    const end = el.selectionEnd ?? start;
    const body = `${draft.body.slice(0, start)}${token}${draft.body.slice(end)}`;
    setDraft((d) => ({ ...d, body }));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const readOnly = !canSave || !meta?.editable;

  if (!allowed) {
    return (
      <Page className={pageClass}>
        <h1 className="text-2xl font-black">Settings</h1>
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          Your role cannot open Settings. Ask an admin if you need the reply templates changed.
        </div>
      </Page>
    );
  }

  return (
    <Page className={pageClass}>
      <div className="mb-5">
        <h1 className="text-2xl font-black">Settings</h1>
        <p className="mt-1 text-sm text-gray-600">
          The mails sent from the Reply buttons on a lead. Each goes out from <span className="font-semibold">{meta?.from || "response@tritorc.com"}</span> when someone clicks the button; nothing is sent automatically.
        </p>
      </div>

      {loadError && (
        <div role="alert" className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {loadError}
          <button type="button" onClick={load} className="rounded border border-red-300 bg-white px-2 py-1 text-xs font-bold">
            Retry
          </button>
        </div>
      )}

      {meta && !canSave && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          You can see the templates, but only an admin can change them.
        </div>
      )}
      {meta && canSave && !meta.editable && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          Saving is not available yet: the database update for templates has not been run. The original wording is used until then.
        </div>
      )}

      {!meta && !loadError && (
        <div className="flex h-40 items-center justify-center text-sm text-gray-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
        </div>
      )}

      {meta && (
        <div className="grid gap-5 lg:grid-cols-[16rem_1fr]">
          <nav aria-label="Mail templates" className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {templates.map((t) => {
              const active = t.template === selected;
              return (
                <button
                  key={t.template}
                  type="button"
                  onClick={() => setSelected(t.template)}
                  className={`min-w-[10rem] rounded-xl border p-3 text-left transition lg:min-w-0 ${
                    active ? "border-[#D6312F] bg-red-50" : "bg-white hover:bg-gray-50"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2 text-sm font-bold">
                    {t.label}
                    {t.is_custom && <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-blue-700">Edited</span>}
                  </span>
                  <span className="mt-0.5 block text-xs text-gray-500">{t.description}</span>
                </button>
              );
            })}
          </nav>

          {current && (
            <div className="grid gap-5 xl:grid-cols-2">
              <section className="space-y-4">
                <div>
                  <label htmlFor="tpl-subject" className="text-xs font-bold uppercase text-gray-500">
                    Subject
                  </label>
                  <input
                    id="tpl-subject"
                    type="text"
                    value={draft.subject}
                    maxLength={200}
                    disabled={readOnly || busy}
                    onChange={(e) => setDraft((d) => ({ ...d, subject: e.target.value }))}
                    className="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm disabled:bg-gray-50"
                  />
                </div>

                <div>
                  <label htmlFor="tpl-body" className="text-xs font-bold uppercase text-gray-500">
                    Message
                  </label>
                  <textarea
                    id="tpl-body"
                    ref={bodyRef}
                    rows={14}
                    value={draft.body}
                    maxLength={5000}
                    disabled={readOnly || busy}
                    onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))}
                    className="mt-1 w-full rounded-lg border bg-white px-3 py-2 font-mono text-sm leading-relaxed disabled:bg-gray-50"
                  />
                  <p className="mt-1 text-xs text-gray-500">A blank line starts a new paragraph. Email addresses become links.</p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase text-gray-500">Fill in automatically</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {meta.placeholders.map((key) => (
                      <button
                        key={key}
                        type="button"
                        disabled={readOnly || busy}
                        onClick={() => insert(key)}
                        title={PLACEHOLDER_HELP[key]}
                        className="rounded-full border bg-white px-2.5 py-1 font-mono text-xs hover:bg-gray-50 disabled:opacity-50"
                      >
                        {`{{${key}}}`}
                      </button>
                    ))}
                  </div>
                  <ul className="mt-2 space-y-0.5 text-xs text-gray-500">
                    {meta.placeholders.map((key) => (
                      <li key={key}>
                        <span className="font-mono">{`{{${key}}}`}</span> is {PLACEHOLDER_HELP[key]}
                      </li>
                    ))}
                  </ul>
                </div>

                {!readOnly && (
                  <div className="flex flex-wrap items-center gap-2 border-t pt-4">
                    <button
                      type="button"
                      onClick={save}
                      disabled={!dirty || busy || !draft.subject.trim() || !draft.body.trim()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#D6312F] px-4 py-2 text-sm font-bold text-white hover:bg-[#b72826] disabled:opacity-50"
                    >
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      Save changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft({ subject: current.subject, body: current.body })}
                      disabled={!dirty || busy}
                      className="rounded-lg border bg-white px-3 py-2 text-sm font-bold disabled:opacity-50"
                    >
                      Undo edits
                    </button>
                    <button
                      type="button"
                      onClick={resetToDefault}
                      disabled={busy || (!current.is_custom && matchesDefault)}
                      className="inline-flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-sm font-bold text-gray-700 disabled:opacity-50"
                    >
                      <RotateCcw className="h-4 w-4" /> Original wording
                    </button>
                    {dirty && <span className="text-xs font-semibold text-amber-600">Unsaved changes</span>}
                  </div>
                )}
                {current.is_custom && current.updated_at && (
                  <p className="text-xs text-gray-500">
                    Last saved {ago(current.updated_at)}
                    {current.updated_by ? ` by ${current.updated_by}` : ""}.
                  </p>
                )}
              </section>

              <section>
                <p className="mb-1 text-xs font-bold uppercase text-gray-500">What the lead will receive</p>
                <MailPreview preview={preview} loading={previewing} error={previewError} height={380} />
                <p className="mt-2 text-xs text-gray-500">Shown with a sample lead. Opening a lead and clicking a reply button shows the mail with their real details before it is sent.</p>
              </section>
            </div>
          )}
        </div>
      )}
    </Page>
  );
}
