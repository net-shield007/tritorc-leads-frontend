"use client";

import { useContext } from "react";
import { toast } from "react-toastify";
import api from "@/lib/axios";
import { AuthContext } from "@/context/AuthContext";
import SettingsView from "@/components/admin/SettingsView";

// The reply mails live in one place for every kind of lead, so this is the same editor as /admin/settings,
// signed in with this dashboard's login.
const client = {
  fetchTemplates: async () => (await api.get("/ppc/templates")).data,
  saveTemplate: async (template, { subject, body }) => (await api.put(`/ppc/templates/${template}`, { subject, body })).data,
  resetTemplate: async (template) => (await api.delete(`/ppc/templates/${template}`)).data,
  previewTemplate: async (template, { subject, body } = {}, options = {}) => {
    const payload = { template };
    if (subject !== undefined) payload.subject = subject;
    if (body !== undefined) payload.body = body;
    return (await api.post("/ppc/templates/preview", payload, { signal: options.signal })).data;
  },
};

const notify = { success: (m) => toast.success(m), error: (m) => toast.error(m) };

export default function LegacySettings() {
  const { role } = useContext(AuthContext);
  return <SettingsView role={role} client={client} notify={notify} embedded />;
}
