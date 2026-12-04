"use client";

import { Loader2 } from "lucide-react";

// The mail as the lead will receive it: From / To / Subject, then the message. The HTML sits in a
// sandboxed frame (no scripts), so what you see is what is sent.
export default function MailPreview({ preview, loading, error, height = 260 }) {
  if (loading && !preview) {
    return (
      <div className="flex h-24 items-center justify-center rounded-lg border bg-gray-50 text-sm text-gray-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading preview…
      </div>
    );
  }
  if (error && !preview) {
    return <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>;
  }
  if (!preview) return null;

  return (
    <div className={`overflow-hidden rounded-lg border bg-white text-sm ${loading ? "opacity-60" : ""}`}>
      <dl className="grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-1 border-b bg-gray-50 p-3 text-xs">
        <dt className="font-bold uppercase text-gray-500">From</dt>
        <dd className="break-all text-gray-800">{preview.from}</dd>
        <dt className="font-bold uppercase text-gray-500">To</dt>
        <dd className="break-all text-gray-800">{preview.to || <span className="text-gray-400">the lead (sample details shown)</span>}</dd>
        <dt className="font-bold uppercase text-gray-500">Subject</dt>
        <dd className="break-words font-semibold text-gray-900">{preview.subject}</dd>
      </dl>
      <iframe
        title="Mail preview"
        sandbox=""
        srcDoc={`<base target="_blank"><body style="margin:12px;font:14px/1.5 Arial,Helvetica,sans-serif;color:#222">${preview.html}</body>`}
        className="block w-full"
        style={{ height }}
      />
    </div>
  );
}
