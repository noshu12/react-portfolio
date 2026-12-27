"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface FieldConfig {
  name: string;
  label: string;
  type?: "text" | "textarea" | "number" | "checkbox" | "select" | "upload-image" | "upload-video" | "upload-pdf";
  options?: string[];
  placeholder?: string;
  help?: string;
  required?: boolean;
}

type Row = Record<string, unknown> & { id: number };

const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 outline-none focus:border-neutral-900";

// File upload is disabled on the live site (Vercel) — paste a link there.
// Setting NEXT_PUBLIC_DISABLE_UPLOADS=1 hides the file inputs
// (the API also returns 501 in production; this is only UI cleanup).
const uploadsDisabled = process.env.NEXT_PUBLIC_DISABLE_UPLOADS === "1";
const uploadNote =
  "Uploads are disabled on the live site — paste an image/video link instead. File upload only works locally.";

export default function CrudEditor({
  resource,
  title,
  description,
  fields,
  rowTitle,
  rowSubtitle,
}: {
  resource: string;
  title: string;
  description: string;
  fields: FieldConfig[];
  rowTitle: (row: Row) => string;
  rowSubtitle?: (row: Row) => string;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (): Promise<Row[]> => {
    setLoading(true);
    const res = await fetch(`/api/admin/${resource}`);
    const json = await res.json().catch(() => []);
    let loaded: Row[] = [];
    if (res.ok && Array.isArray(json)) {
      loaded = json;
      setRows(json);
    } else setError("Could not load. Are you logged in?");
    setLoading(false);
    return loaded;
  }, [resource]);

  const autoOpened = useRef(false);

  useEffect(() => {
    // Dashboard "Add a project" links here with ?new=1 — open the new-entry
    // form straight away once the existing rows (and their order values) load.
    load().then((loaded) => {
      if (autoOpened.current) return;
      autoOpened.current = true;
      if (new URLSearchParams(window.location.search).get("new") === "1") {
        startCreate(loaded);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  function startCreate(sourceRows: Row[] = rows) {
    const initial: Record<string, unknown> = {};
    for (const f of fields) {
      if (f.type === "checkbox") {
        initial[f.name] = false;
      } else if (f.type === "number") {
        // Next free order: one past the highest existing value, so gaps in
        // the sequence (e.g. archive orders 11-18) never cause a collision.
        const existing = sourceRows
          .map((r) => Number(r[f.name]))
          .filter((n) => Number.isFinite(n));
        initial[f.name] = existing.length ? Math.max(...existing) + 1 : 1;
      } else {
        initial[f.name] = "";
      }
    }
    setForm(initial);
    setCreating(true);
    setEditing(null);
    setError("");
    setNotice("");
  }

  function startEdit(row: Row) {
    setForm({ ...row });
    setEditing(row);
    setCreating(false);
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function upload(field: FieldConfig, file: File) {
    const kind = field.type === "upload-image" ? "image" : field.type === "upload-video" ? "video" : "pdf";
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Upload failed.");
      setForm((f) => ({ ...f, [field.name]: json.url }));
      setNotice(`Uploaded ${file.name}. Remember to save.`);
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
    try {
      const url = editing ? `/api/admin/${resource}/${editing.id}` : `/api/admin/${resource}`;
      const res = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not save.");
      setNotice(editing ? "Saved. The website is updated in all 7 designs." : "Added. The website is updated in all 7 designs.");
      setEditing(null);
      setCreating(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete "${rowTitle(row)}"? This cannot be undone.`)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/${resource}/${row.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete.");
      setNotice("Deleted.");
      if (editing?.id === row.id) setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.");
    } finally {
      setBusy(false);
    }
  }

  const showForm = creating || editing;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight">{title}</h1>
          <p className="mt-1 max-w-xl text-neutral-600">{description}</p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={() => startCreate()}
            disabled={loading}
            className="rounded-full bg-neutral-950 px-6 py-2.5 font-semibold text-white transition hover:opacity-80 disabled:opacity-50"
          >
            + Add new
          </button>
        )}
      </div>

      {notice && (
        <p className="mt-5 rounded-xl border border-emerald-600/40 bg-emerald-50 px-4 py-3 font-medium text-emerald-900">{notice}</p>
      )}
      {error && (
        <p className="mt-5 rounded-xl border border-red-600/40 bg-red-50 px-4 py-3 font-medium text-red-900">{error}</p>
      )}

      {showForm && (
        <form onSubmit={save} className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 sm:p-8">
          <h2 className="text-xl font-bold">{editing ? `Edit: ${rowTitle(editing)}` : "Add new"}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {fields.map((field) => {
              const value = form[field.name];
              const wide = field.type === "textarea";
              return (
                <div key={field.name} className={wide ? "sm:col-span-2" : ""}>
                  <label htmlFor={`f-${field.name}`} className="mb-1.5 block text-sm font-semibold">
                    {field.label}
                    {field.required && <span className="text-red-600"> *</span>}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      id={`f-${field.name}`}
                      rows={4}
                      required={field.required}
                      value={String(value ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) => setForm((f) => ({ ...f, [field.name]: e.target.value }))}
                      className={inputClass}
                    />
                  ) : field.type === "select" ? (
                    <select
                      id={`f-${field.name}`}
                      value={String(value ?? field.options?.[0] ?? "")}
                      onChange={(e) => setForm((f) => ({ ...f, [field.name]: e.target.value }))}
                      className={inputClass}
                    >
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "checkbox" ? (
                    <label className="flex items-center gap-3 rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5">
                      <input
                        id={`f-${field.name}`}
                        type="checkbox"
                        checked={value === true}
                        onChange={(e) => setForm((f) => ({ ...f, [field.name]: e.target.checked }))}
                        className="h-5 w-5 accent-neutral-950"
                      />
                      <span className="text-sm font-medium">{field.placeholder ?? "Yes"}</span>
                    </label>
                  ) : field.type?.startsWith("upload") ? (
                    <div className="space-y-2">
                      <input
                        id={`f-${field.name}`}
                        type="text"
                        value={String(value ?? "")}
                        placeholder={field.placeholder ?? "Paste a URL or upload below"}
                        onChange={(e) => setForm((f) => ({ ...f, [field.name]: e.target.value }))}
                        className={inputClass}
                      />
                      {!uploadsDisabled && (
                        <input
                          type="file"
                          aria-label={`Upload ${field.label}`}
                          accept={
                            field.type === "upload-image"
                              ? "image/png,image/jpeg,image/webp,image/gif"
                              : field.type === "upload-video"
                                ? "video/mp4,video/webm"
                                : "application/pdf"
                          }
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) upload(field, file);
                          }}
                          className="w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-neutral-950 file:px-4 file:py-2 file:font-semibold file:text-white"
                        />
                      )}
                      <p className="text-xs text-neutral-500">{uploadNote}</p>
                      {typeof value === "string" && value && field.type === "upload-image" && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={value} alt="" className="h-24 rounded-xl object-cover ring-1 ring-neutral-200" />
                      )}
                      {typeof value === "string" && value && field.type === "upload-video" && !value.includes("youtube") && !value.includes("vimeo") && (
                        <video src={value} controls className="h-32 rounded-xl ring-1 ring-neutral-200" preload="metadata" />
                      )}
                    </div>
                  ) : (
                    <input
                      id={`f-${field.name}`}
                      type={field.type === "number" ? "number" : "text"}
                      required={field.required}
                      value={String(value ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          [field.name]: field.type === "number" ? Number(e.target.value) : e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  )}
                  {field.help && <p className="mt-1.5 text-xs text-neutral-500">{field.help}</p>}
                </div>
              );
            })}
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-neutral-950 px-7 py-2.5 font-semibold text-white transition hover:opacity-80 disabled:opacity-50"
            >
              {busy ? "Saving…" : editing ? "Save changes" : "Add"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setCreating(false);
              }}
              className="rounded-full border border-neutral-300 px-7 py-2.5 font-semibold transition hover:border-neutral-900"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-neutral-200">
        {loading ? (
          <p className="px-6 py-10 text-neutral-500">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="px-6 py-10 text-neutral-500">Nothing here yet. Press “Add new”.</p>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {rows.map((row) => (
              <li key={row.id} className="flex items-center gap-3 px-6 py-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{rowTitle(row)}</p>
                  {rowSubtitle && <p className="truncate text-sm text-neutral-500">{rowSubtitle(row)}</p>}
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(row)}
                    className="w-24 rounded-full border border-neutral-300 px-4 py-1.5 text-center text-sm font-semibold transition hover:border-neutral-900"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(row)}
                    disabled={busy}
                    className="w-24 rounded-full border border-red-300 px-4 py-1.5 text-center text-sm font-semibold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
