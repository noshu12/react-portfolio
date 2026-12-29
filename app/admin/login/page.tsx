"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: fd.get("password") }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Login failed.");
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,#2a3305,#0a0a0a_55%)] px-5 py-10 text-white">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-3xl bg-white/[0.04] p-7 shadow-2xl ring-1 ring-white/15 backdrop-blur sm:p-8">
        <p className="font-mono text-[11px] tracking-[0.3em] text-white/50 uppercase">Portfolio</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Admin login</h1>
        <label htmlFor="password" className="mt-7 mb-1.5 block text-sm font-medium text-white/70">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 outline-none placeholder:text-white/30 focus:border-[#c8f31d]"
          placeholder="Admin password"
        />
        {error && <p className="mt-3 text-sm font-medium text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-full bg-[#c8f31d] px-6 py-3 font-bold text-neutral-950 transition hover:brightness-110 disabled:opacity-50"
        >
          {busy ? "Checking…" : "Log in"}
        </button>
        <p className="mt-5 text-xs leading-relaxed text-white/45">
          The password is set in the <code className="text-white/70">ADMIN_PASSWORD</code> environment variable.
        </p>
      </form>
    </main>
  );
}
