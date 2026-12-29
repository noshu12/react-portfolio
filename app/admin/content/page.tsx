"use client";

import { useEffect, useState } from "react";

const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-4 focus:ring-[#c8f31d]/30";
const labelClass = "mb-1.5 block text-sm font-semibold";

// Uploads always show. Server stores live files in Supabase Storage;
// if storage setup is pending it returns a clear setup message and
// pasting a link above still works. No disable flag hides this.
const uploadNote = "Upload a file, or paste a link above. Live files are stored in Supabase Storage.";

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

  if (loading) return <div className="animate-pulse rounded-3xl bg-white p-8 shadow-sm ring-1 ring-neutral-200" aria-label="Loading site content"><div className="h-8 w-48 rounded bg-neutral-200" /><div className="mt-6 grid gap-5 sm:grid-cols-2">{Array.from({length:6}).map((_,i)=><div key={i} className="h-16 rounded-xl bg-neutral-100" />)}</div></div>;

  return (
    <div>
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Site content</h1>
      <p className="mt-1 max-w-xl text-neutral-600">
        Hero text, about, contact details, photo and CV — shared by all 7 designs.
      </p>

      {notice && (
        <p className="mt-5 rounded-xl border border-emerald-600/40 bg-emerald-50 px-4 py-3 font-medium text-emerald-900">{notice}</p>
      )}
      {error && (
        <p className="mt-5 rounded-xl border border-red-600/40 bg-red-50 px-4 py-3 font-medium text-red-900">{error}</p>
      )}

      <form onSubmit={save} className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-200 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={labelClass}>Name</label>
            <input id="name" value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="tagline" className={labelClass}>Tagline</label>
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
            <label htmlFor="statContracts" className={labelClass}>Smart contracts count (stat)</label>
            <input id="statContracts" inputMode="numeric" value={form.statContracts ?? ""} onChange={(e) => set("statContracts", e.target.value)} className={inputClass} placeholder="21" />
            <p className="mt-1.5 text-xs text-neutral-500">Shown in every design&apos;s stats and marquee. Selected-projects and fields counts update automatically from your projects.</p>
          </div>
          <div>
            <label htmlFor="statTests" className={labelClass}>Passing tests count (stat)</label>
            <input id="statTests" inputMode="numeric" value={form.statTests ?? ""} onChange={(e) => set("statTests", e.target.value)} className={inputClass} placeholder="152" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="fieldsJson" className={labelClass}>Field descriptions (JSON, optional)</label>
            <textarea id="fieldsJson" rows={6} value={form.fieldsJson ?? ""} onChange={(e) => set("fieldsJson", e.target.value)} className={`${inputClass} font-mono text-xs`} placeholder='[{"name":"Blockchain","blurb":"...","points":["..."]}]' />
            <p className="mt-1.5 text-xs text-neutral-500">Fields themselves come from your project categories — add a project in a new category and a new field appears. This JSON only sets each field&apos;s description and bullet points.</p>
          </div>
          <div className="sm:col-span-2 pt-2">
            <h2 className="text-lg font-black tracking-tight">Headings, stats &amp; moving words</h2>
            <p className="text-xs text-neutral-500">Everything below changes the live site in all 7 designs. Selected-projects and fields numbers count themselves from your projects; overrides are only if you want a different number shown.</p>
          </div>
          <div>
            <label htmlFor="headingWork" className={labelClass}>Selected work heading</label>
            <input id="headingWork" value={form.headingWork ?? ""} onChange={(e) => set("headingWork", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="headingArchive" className={labelClass}>Archive heading</label>
            <input id="headingArchive" value={form.headingArchive ?? ""} onChange={(e) => set("headingArchive", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="headingAbout" className={labelClass}>About heading</label>
            <input id="headingAbout" value={form.headingAbout ?? ""} onChange={(e) => set("headingAbout", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="headingExperience" className={labelClass}>Experience heading</label>
            <input id="headingExperience" value={form.headingExperience ?? ""} onChange={(e) => set("headingExperience", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="headingContact" className={labelClass}>Contact heading</label>
            <input id="headingContact" value={form.headingContact ?? ""} onChange={(e) => set("headingContact", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="footerText" className={labelClass}>Footer line</label>
            <input id="footerText" value={form.footerText ?? ""} onChange={(e) => set("footerText", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="statSelectedOverride" className={labelClass}>Selected count override (blank = auto)</label>
            <input id="statSelectedOverride" value={form.statSelectedOverride ?? ""} onChange={(e) => set("statSelectedOverride", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="statFieldsOverride" className={labelClass}>Fields count override (blank = auto)</label>
            <input id="statFieldsOverride" value={form.statFieldsOverride ?? ""} onChange={(e) => set("statFieldsOverride", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="statSelectedLabel" className={labelClass}>Stat 1 label</label>
            <input id="statSelectedLabel" value={form.statSelectedLabel ?? ""} onChange={(e) => set("statSelectedLabel", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="statSelectedSub" className={labelClass}>Stat 1 sub-line</label>
            <input id="statSelectedSub" value={form.statSelectedSub ?? ""} onChange={(e) => set("statSelectedSub", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="statFieldsLabel" className={labelClass}>Stat 2 label</label>
            <input id="statFieldsLabel" value={form.statFieldsLabel ?? ""} onChange={(e) => set("statFieldsLabel", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="statFieldsSub" className={labelClass}>Stat 2 sub-line (blank = field names)</label>
            <input id="statFieldsSub" value={form.statFieldsSub ?? ""} onChange={(e) => set("statFieldsSub", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="statContractsLabel" className={labelClass}>Stat 3 label</label>
            <input id="statContractsLabel" value={form.statContractsLabel ?? ""} onChange={(e) => set("statContractsLabel", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="statContractsSub" className={labelClass}>Stat 3 sub-line</label>
            <input id="statContractsSub" value={form.statContractsSub ?? ""} onChange={(e) => set("statContractsSub", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="statTestsLabel" className={labelClass}>Stat 4 label</label>
            <input id="statTestsLabel" value={form.statTestsLabel ?? ""} onChange={(e) => set("statTestsLabel", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="statTestsSub" className={labelClass}>Stat 4 sub-line</label>
            <input id="statTestsSub" value={form.statTestsSub ?? ""} onChange={(e) => set("statTestsSub", e.target.value)} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="marqueeWords" className={labelClass}>Marquee words (one per line)</label>
            <textarea id="marqueeWords" rows={4} value={form.marqueeWords ?? ""} onChange={(e) => set("marqueeWords", e.target.value)} className={inputClass} />
            <p className="mt-1.5 text-xs text-neutral-500">The scrolling tape in each design. Contract/test counts are added automatically at the end.</p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="roleWords" className={labelClass}>Rotating role words (one per line)</label>
            <textarea id="roleWords" rows={4} value={form.roleWords ?? ""} onChange={(e) => set("roleWords", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="photoUrl" className={labelClass}>Photo</label>
            <input id="photoUrl" value={form.photoUrl ?? ""} onChange={(e) => set("photoUrl", e.target.value)} className={inputClass} placeholder="/noushad.jpg or paste a URL" />
            <label className="mt-2 block cursor-pointer rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-3 text-center text-sm font-bold transition hover:border-neutral-900">Choose file<span className="block text-xs font-medium text-neutral-500">or paste a link above</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                aria-label="Upload photo"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) upload("photoUrl", "image", file);
                }}
                className="sr-only"
              />
            </label>
            <p className="mt-1.5 text-xs text-neutral-500">{uploadNote}</p>
            {form.photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.photoUrl} alt="" className="mt-3 h-28 rounded-2xl object-cover ring-1 ring-neutral-200" />
            )}
          </div>
          <div>
            <label htmlFor="cvUrl" className={labelClass}>CV (PDF)</label>
            <input id="cvUrl" value={form.cvUrl ?? ""} onChange={(e) => set("cvUrl", e.target.value)} className={inputClass} placeholder="Upload your Master CV PDF below" />
            <label className="mt-2 block cursor-pointer rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-3 text-center text-sm font-bold transition hover:border-neutral-900">Choose file<span className="block text-xs font-medium text-neutral-500">or paste a link above</span>
              <input
                type="file"
                accept="application/pdf"
                aria-label="Upload CV PDF"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) upload("cvUrl", "pdf", file);
                }}
                className="sr-only"
              />
            </label>
            <p className="mt-1.5 text-xs text-neutral-500">{uploadNote}</p>
            <p className="mt-1.5 text-xs text-neutral-500">
              {form.cvUrl ? "Uploaded CV is live on the site (it replaces the built-in Master CV)." : "No uploaded CV — the site serves the Master CV at /cv.pdf until you upload a newer one here."}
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
