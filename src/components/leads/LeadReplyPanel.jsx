"use client";

import { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Check, Loader2 } from "lucide-react";
import api from "@/lib/axios";
import { AuthContext } from "@/context/AuthContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import MailPreview from "@/components/admin/MailPreview";
import { REPLY_BUTTONS, replyLabel } from "@/components/admin/replyButtons";
import { ago } from "@/lib/adminDates";

const CAN_REPLY = ["superadmin", "admin", "editor"];

// A 404 without a message from our API means the server has no reply routes yet (an older backend version).
const NOT_DEPLOYED = "Email replies for this type of lead are not available on this server yet. The backend needs to be updated first.";
const failureText = (err, fallback) => {
  const status = err?.response?.status;
  if (err?.response?.data?.error) return err.response.data.error;
  if (status === 404) return NOT_DEPLOYED;
  if (!err?.response) return "Could not reach the server. Check your connection and try again.";
  return fallback;
};

// Reply by email from a lead's popup, the same way as on the /admin PPC leads: pick a canned reply, read the
// mail as this lead will get it, confirm, and it goes out from response@tritorc.com. Everything sent is listed.
// kind: "contact" | "product" | "distribution" (the lead's API path). onStatusChange(status) is called when
// the reply moved the lead to a new status ("We will help you" marks a new lead as Contacted).
export default function LeadReplyPanel({ kind, lead, role: roleProp, onStatusChange }) {
  const { role: contextRole } = useContext(AuthContext);
  const role = roleProp || contextRole;
  const allowed = CAN_REPLY.includes(role);
  const [history, setHistory] = useState([]);
  const [sending, setSending] = useState(null);
  const [confirm, setConfirm] = useState(null); // { btn, previous }
  const [mail, setMail] = useState({ preview: null, loading: false, error: "" });
  const base = `/${kind}/${lead.id}`;

  // What has already been sent to this lead.
  useEffect(() => {
    if (!allowed) return undefined;
    let alive = true;
    setHistory([]);
    api
      .get(`${base}/replies`)
      .then((res) => alive && setHistory(res.data.data || []))
      .catch(() => {}); // the buttons still work; they just cannot warn about a repeat
    return () => {
      alive = false;
    };
  }, [base, allowed]);

  // The mail as it will be sent, shown in the confirmation dialog.
  const template = confirm && confirm.btn.template;
  useEffect(() => {
    if (!template) return undefined;
    let alive = true;
    setMail({ preview: null, loading: true, error: "" });
    api
      .post(`${base}/reply-preview`, { template })
      .then((res) => alive && setMail({ preview: res.data, loading: false, error: "" }))
      .catch((err) => alive && setMail({ preview: null, loading: false, error: failureText(err, "Could not load the preview.") }));
    return () => {
      alive = false;
    };
  }, [base, template]);

  if (!allowed) return null;

  const askToSend = (btn) => {
    const previous = history.find((r) => r.template === btn.template); // newest first
    setConfirm({ btn, previous });
  };

  const send = async (btn, force) => {
    setSending(btn.template);
    try {
      const res = await api.post(`${base}/reply`, { template: btn.template, force });
      toast.success(`Sent to ${res.data.to || lead.email}`);
      setHistory((h) => [{ template: btn.template, to_email: res.data.to, created_at: new Date().toISOString() }, ...h]);
      if (res.data.status && res.data.status !== lead.status && onStatusChange) onStatusChange(res.data.status);
    } catch (err) {
      const data = err?.response?.data;
      if (err?.response?.status === 409 && data?.sent_at) {
        // Another admin sent it after this popup was opened.
        setHistory((h) => [{ template: btn.template, created_at: data.sent_at }, ...h]);
        toast.warn(`${btn.label} was already sent ${ago(data.sent_at)}. Open it again to send it once more.`);
      } else {
        toast.error(failureText(err, "Could not send the email. Please try again."));
      }
    } finally {
      setSending(null);
    }
  };

  return (
    <section className="rounded-xl border bg-gray-50 p-4">
      <p className="mb-2 text-xs font-bold uppercase text-gray-500">Reply by email (sent from response@tritorc.com)</p>
      <div className="flex flex-wrap gap-2">
        {REPLY_BUTTONS.map((btn) => {
          const done = history.some((r) => r.template === btn.template);
          return (
            <button
              key={btn.template}
              type="button"
              disabled={sending !== null}
              onClick={() => askToSend(btn)}
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-bold disabled:opacity-50 ${
                done ? "border-green-300 bg-green-50 text-green-700" : "bg-white text-gray-800 hover:bg-gray-50"
              }`}
            >
              {sending === btn.template ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : done ? <Check className="h-3.5 w-3.5" /> : null}
              {btn.label}
            </button>
          );
        })}
      </div>
      {history.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs text-gray-500">
          {history.map((r, i) => (
            <li key={i}>
              ✓ {replyLabel(r.template)} · {ago(r.created_at)}
              {r.sent_by ? ` · by ${r.sent_by}` : ""}
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto bg-white text-gray-900">
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm && confirm.previous ? "Send this reply again?" : "Send this reply?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirm && confirm.previous
                ? `"${confirm.btn.label}" was already sent to ${lead.email} ${ago(confirm.previous.created_at)}. Send it again?`
                : confirm && `Send ${confirm.btn.what} to ${lead.email}? It goes out from response@tritorc.com right away.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <MailPreview preview={mail.preview} loading={mail.loading} error={mail.error} height={240} />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-[#D6312F] hover:bg-[#b72826]"
              disabled={!mail.preview}
              onClick={() => confirm && send(confirm.btn, !!confirm.previous)}
            >
              Send
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
