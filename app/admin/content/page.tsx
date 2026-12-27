"use client";

import { useEffect, useState } from "react";

const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 outline-none focus:border-neutral-900";
const labelClass = "mb-1.5 block text-sm font-semibold";

// Live site (Vercel) par file upload band hai — wahan link dalna hai.
// NEXT_PUBLIC_DISABLE_UPLOADS=1 set karne se file inputs hide ho jate hain
// (API bhi production mein 501 deti hai, ye sirf UI ki safai hai).
const uploadsDisabled = process.env.NEXT_PUBLIC_DISABLE_UPLOADS === "1";
const uploadNote =
  "Online upload band hai live site par — photo/CV ka link dalo. File upload sirf local par chalta hai.";

export default function AdminContentPage() {
  const [form, setForm] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((json) => setForm(json ?? {}))
      .catch(() => setError("Could not load site content."))
      .finally(() => setLoading(false));
  }, []);

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function upload(key: string, kind: "image" | "pdf", file: File) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Upload failed.");
      set(key, json.url);
      setNotice(`Uploaded ${file.name}. Press Save to apply it everywhere.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not save.");
      setNotice("Saved. All 7 designs now show the new content.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="text-neutral-500">Loading…</p>;

  return (
    <div>
      <h1 className="text-3xl font-black tracking-tight">Site content</h1>
      <p className="mt-1 max-w-xl text-neutral-600">
        Hero text, about, contact details, photo and CV — shared by all 7 designs.
      </p>

      {notice && (
        <p className="mt-5 rounded-xl border border-emerald-600/40 bg-emerald-50 px-4 py-3 font-medium text-emerald-900">{notice}</p>
      )}
      {error && (
        <p className="mt-5 rounded-xl border border-red-600/40 bg-red-50 px-4 py-3 font-medium text-red-900">{error}</p>
      )}

      <form onSubmit={save} className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={labelClass}>Name</label>
            <input id="name" value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="tagline" className={labelClass}>Tagline (three fields)</label>
            <input id="tagline" value={form.tagline ?? ""} onChange={(e) => set("tagline", e.target.value)} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="heroIntro" className={labelClass}>Hero intro</label>
            <textarea id="heroIntro" rows={3} value={form.heroIntro ?? ""} onChange={(e) => set("heroIntro", e.target.value)} className={inputClass} />
            <p className="mt-1.5 text-xs text-neutral-500">Identity only — no single project&apos;s numbers in the hero.</p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="about" className={labelClass}>About paragraph</label>
            <textarea id="about" rows={4} value={form.about ?? ""} onChange={(e) => set("about", e.target.value)} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="aboutBullets" className={labelClass}>About bullet points</label>
            <textarea id="aboutBullets" rows={5} value={form.aboutBullets ?? ""} onChange={(e) => set("aboutBullets", e.target.value)} className={inputClass} />
            <p className="mt-1.5 text-xs text-neutral-500">One bullet per line. Balanced amount — not empty, not overfilled.</p>
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>Contact email (shown on site)</label>
            <input id="email" type="email" value={form.email ?? ""} onChange={(e) => set("email", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="availability" className={labelClass}>Availability line</label>
            <input id="availability" value={form.availability ?? ""} onChange={(e) => set("availability", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="github" className={labelClass}>GitHub URL</label>
            <input id="github" value={form.github ?? ""} onChange={(e) => set("github", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="linkedin" className={labelClass}>LinkedIn URL</label>
            <input id="linkedin" value={form.linkedin ?? ""} onChange={(e) => set("linkedin", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="twitter" className={labelClass}>Twitter / X URL (optional)</label>
            <input id="twitter" value={form.twitter ?? ""} onChange={(e) => set("twitter", e.target.value)} className={inputClass} placeholder="Leave blank to hide" />
          </div>
          <div>
            <label htmlFor="photoUrl" className={labelClass}>Photo</label>
            <input id="photoUrl" value={form.photoUrl ?? ""} onChange={(e) => set("photoUrl", e.target.value)} className={inputClass} placeholder="/noushad.jpg or paste a URL" />
            {!uploadsDisabled && (
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                aria-label="Upload photo"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) upload("photoUrl", "image", file);
                }}
                className="mt-2 w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-neutral-950 file:px-4 file:py-2 file:font-semibold file:text-white"
              />
            )}
            <p className="mt-1.5 text-xs text-neutral-500">{uploadNote}</p>
            {form.photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.photoUrl} alt="" className="mt-3 h-28 rounded-2xl object-cover ring-1 ring-neutral-200" />
            )}
          </div>
          <div>
            <label htmlFor="cvUrl" className={labelClass}>CV (PDF)</label>
            <input id="cvUrl" value={form.cvUrl ?? ""} onChange={(e) => set("cvUrl", e.target.value)} className={inputClass} placeholder="Upload your Master CV PDF below" />
            {!uploadsDisabled && (
              <input
                type="file"
                accept="application/pdf"
                aria-label="Upload CV PDF"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) upload("cvUrl", "pdf", file);
                }}
                className="mt-2 w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-neutral-950 file:px-4 file:py-2 file:font-semibold file:text-white"
              />
            )}
            <p className="mt-1.5 text-xs text-neutral-500">{uploadNote}</p>
            <p className="mt-1.5 text-xs text-neutral-500">
              {form.cvUrl ? "Uploaded CV is live on the site (it replaces the generated CV)." : "No uploaded CV — the site serves a generated CV until you upload your Master CV PDF here."}
            </p>
          </div>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="mt-7 rounded-full bg-neutral-950 px-8 py-3 font-semibold text-white transition hover:opacity-80 disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save site content"}
        </button>
      </form>
    </div>
  );
}
