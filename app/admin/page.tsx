"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Counts {
  projects: number;
  featured: number;
  skills: number;
  experience: number;
  certifications: number;
  messages: number;
  unread: number;
}

export default function AdminDashboardPage() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [recent, setRecent] = useState<{ id: number; name: string; subject: string; createdAt: string; isRead: boolean }[]>([]);

  useEffect(() => {
    async function load() {
      const [projects, skills, experience, certifications, messages] = await Promise.all(
        ["projects", "skills", "experience", "certifications", "messages"].map((r) =>
          fetch(`/api/admin/${r}`).then((res) => res.json()).catch(() => [])
        )
      );
      const safe = (v: unknown) => (Array.isArray(v) ? v : []);
      setCounts({
        projects: safe(projects).length,
        featured: safe(projects).filter((p: { featured: boolean }) => p.featured).length,
        skills: safe(skills).length,
        experience: safe(experience).length,
        certifications: safe(certifications).length,
        messages: safe(messages).length,
        unread: safe(messages).filter((m: { isRead: boolean }) => !m.isRead).length,
      });
      setRecent(safe(messages).slice(0, 5));
    }
    load();
  }, []);

  const noun = (count: number, singular: string, plural: string) => (count === 1 ? singular : plural);
  const cards: [string, number | string, string][] = counts
    ? [
        [noun(counts.projects, "Project", "Projects"), counts.projects, "/admin/projects"],
        ["In Selected Work", counts.featured, "/admin/projects"],
        [noun(counts.skills, "Skill category", "Skill categories"), counts.skills, "/admin/skills"],
        [noun(counts.experience, "Experience entry", "Experience entries"), counts.experience, "/admin/experience"],
        [noun(counts.certifications, "Certification", "Certifications"), counts.certifications, "/admin/certifications"],
        [noun(counts.unread, "Unread message", "Unread messages"), counts.unread, "/admin/inbox"],
      ]
    : [];

  return (
    <div>
      <p className="font-mono text-[11px] font-bold tracking-[0.25em] text-neutral-500 uppercase">Overview</p>
      <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Dashboard</h1>
      <p className="mt-1 max-w-xl text-neutral-600">
        Everything here feeds all 7 designs at once. Change it once, it changes everywhere — no Firebase, no code.
      </p>

      {!counts ? (
        // Skeleton cards in the same grid/size as the real counts, so the
        // numbers appear in place instead of flashing in and shifting layout.
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading counts">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-3xl bg-white p-6 shadow-sm ring-1 ring-neutral-200">
              <div className="h-10 w-14 rounded-lg bg-neutral-200" />
              <div className="mt-2 h-5 w-32 rounded bg-neutral-100" />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(([label, value, href]) => (
            <Link
              key={label}
              href={href}
              className="group rounded-3xl border-t-4 border-t-[#c8f31d] bg-white p-6 shadow-sm ring-1 ring-neutral-200 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-neutral-900"
            >
              <p className="text-4xl font-black tracking-tight">{value}</p>
              <p className="mt-1 font-medium text-neutral-600">{label} <span aria-hidden="true" className="opacity-0 transition group-hover:opacity-100">→</span></p>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Latest messages</h2>
          <Link href="/admin/inbox" className="font-semibold underline underline-offset-4">
            Open inbox
          </Link>
        </div>
        {!counts ? (
          <p className="mt-4 text-neutral-500">Loading…</p>
        ) : recent.length === 0 ? (
          <p className="mt-4 text-neutral-500">No messages yet. Contact-form submissions land here (and in email, once the Resend key is added).</p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-100">
            {recent.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className={`truncate ${m.isRead ? "font-medium" : "font-black"}`}>{m.name}</p>
                  <p className="truncate text-sm text-neutral-500">{m.subject || "(no subject)"}</p>
                </div>
                <span className="shrink-0 text-sm text-neutral-400">
                  {new Date(m.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/admin/projects?new=1" className="rounded-full bg-neutral-950 px-6 py-2.5 font-semibold text-white transition hover:opacity-80">
          + Add a project
        </Link>
        <Link href="/admin/content" className="rounded-full border border-neutral-300 bg-white px-6 py-2.5 font-semibold transition hover:border-neutral-900">
          Edit site content / CV
        </Link>
        <Link href="/" className="rounded-full border border-neutral-300 bg-white px-6 py-2.5 font-semibold transition hover:border-neutral-900">
          View website ↗
        </Link>
      </div>
    </div>
  );
}
