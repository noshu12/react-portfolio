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

  const cards: [string, number | string, string][] = counts
    ? [
        ["Projects", counts.projects, "/admin/projects"],
        ["In Selected Work", counts.featured, "/admin/projects"],
        ["Skill categories", counts.skills, "/admin/skills"],
        ["Experience entries", counts.experience, "/admin/experience"],
        ["Certifications", counts.certifications, "/admin/certifications"],
        ["Unread messages", counts.unread, "/admin/inbox"],
      ]
    : [];

  return (
    <div>
      <h1 className="text-3xl font-black tracking-tight">Dashboard</h1>
      <p className="mt-1 max-w-xl text-neutral-600">
        Everything here feeds all 7 designs at once. Change it once, it changes everywhere — no Firebase, no code.
      </p>

      {!counts ? (
        <p className="mt-8 text-neutral-500">Loading…</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(([label, value, href]) => (
            <Link
              key={label}
              href={href}
              className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <p className="text-4xl font-black tracking-tight">{value}</p>
              <p className="mt-1 font-medium text-neutral-600">{label}</p>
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
        {recent.length === 0 ? (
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
        <Link href="/admin/projects" className="rounded-full bg-neutral-950 px-6 py-2.5 font-semibold text-white transition hover:opacity-80">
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
