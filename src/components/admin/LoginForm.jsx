"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { login } from "@/lib/auth";

export default function LoginForm({ notice, onSuccess }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    setLoading(true);
    setError("");
    try {
      await login(form.email, form.password);
      onSuccess();
    } catch (err) {
      setError(err?.response?.data?.error || err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm">
        <p className="text-center text-sm font-bold tracking-widest text-[#D6312F]">TRITORC</p>
        <h1 className="text-2xl font-black mb-6 text-center">Leads dashboard</h1>

        {notice && !error && (
          <p role="status" className="mb-3 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800">
            {notice}
          </p>
        )}

        <label className="sr-only" htmlFor="admin-email">Email</label>
        <input
          id="admin-email"
          name="email"
          type="email"
          placeholder="Email"
          autoComplete="username"
          required
          className="w-full mb-3 px-4 py-3 border rounded-lg cursor-text caret-black"
        />
        <label className="sr-only" htmlFor="admin-password">Password</label>
        <input
          id="admin-password"
          type="password"
          name="password"
          placeholder="Password"
          autoComplete="current-password"
          required
          className="w-full mb-4 px-4 py-3 border rounded-lg cursor-text caret-black"
        />

        {error && (
          <p role="alert" className="text-red-600 text-sm mb-3">
            {error}
          </p>
        )}

        <button
          disabled={loading}
          className="w-full bg-[#D6312F] text-white py-3 rounded-lg font-bold hover:bg-[#b72826] disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Log in
        </button>
      </form>
    </div>
  );
}
