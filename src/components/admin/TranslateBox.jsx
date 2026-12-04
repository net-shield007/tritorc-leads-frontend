"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Languages, Loader2 } from "lucide-react";
import { translateLead } from "@/lib/api";

// "Arabic" for "ar"; falls back to the code when the browser does not know the language.
// Google answers "und" when it cannot tell the language (the browser would call that "root").
function languageName(code) {
  if (!code || String(code).toLowerCase() === "und") return "unknown language";
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) || code;
  } catch (e) {
    return code;
  }
}

// Under a lead's message: a button that has Google translate it to English, and the result. Nothing is
// sent to Google until the button is clicked. Use key={lead.id} so each lead starts fresh.
export default function TranslateBox({ leadId, hasMessage }) {
  const [state, setState] = useState("idle"); // idle | loading | done
  const [result, setResult] = useState(null);
  const [shown, setShown] = useState(true);
  const [copied, setCopied] = useState(false);

  if (!hasMessage) return null;

  const translate = async () => {
    setState("loading");
    try {
      setResult(await translateLead(leadId));
      setShown(true);
      setState("done");
    } catch (err) {
      setState("idle");
      const code = err?.response?.status;
      if (code === 401 || code === 469) return; // session ended: the login screen takes over
      toast.error(err?.response?.data?.error || "Could not translate. Please try again.");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.translated);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      toast.error("Could not copy");
    }
  };

  return (
    <div className="mt-2">
      {state !== "done" && (
        <button
          type="button"
          onClick={translate}
          disabled={state === "loading"}
          className="inline-flex items-center gap-1.5 rounded-lg border bg-white px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          {state === "loading" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Languages className="h-3.5 w-3.5" />}
          {state === "loading" ? "Translating…" : "Translate to English"}
        </button>
      )}

      {state === "done" && result && result.already_english && (
        <p className="text-xs text-gray-500">This message is already in English.</p>
      )}

      {state === "done" && result && result.unknown_language && (
        <p className="text-xs text-gray-500">
          Google could not tell what language this is (it may be too short, only numbers, or not a real language), so there is nothing to translate.
        </p>
      )}

      {state === "done" && result && !result.already_english && !result.unknown_language && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase text-blue-800">
              English translation <span className="font-normal normal-case text-blue-700">(from {languageName(result.detected_language)}, by Google)</span>
            </p>
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" onClick={copy} aria-label="Copy translation" title="Copy translation" className="rounded p-1 text-blue-700 hover:bg-blue-100">
                {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => setShown((s) => !s)} className="rounded px-1.5 py-0.5 text-xs font-bold text-blue-700 hover:bg-blue-100">
                {shown ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          {shown && <div className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-800">{result.translated}</div>}
          {shown && result.truncated && <p className="mt-2 text-xs text-gray-500">Only the first 5,000 characters were translated.</p>}
        </div>
      )}
    </div>
  );
}
