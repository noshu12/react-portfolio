"use client";

import { useCallback, useEffect, useState } from "react";

interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  body: string;
  isRead: boolean;
  emailSent: boolean;
  createdAt: string;
}

export default function AdminInboxPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/messages");
    const json = await res.json().catch(() => []);
    if (res.ok && Array.isArray(json)) setMessages(json);
    else setError("Could not load messages.");
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleRead(m: Message) {
    await fetch(`/api/admin/messages/${m.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: !m.isRead }),
    });
    load();
  }

  async function open(m: Message) {
    setOpenId(openId === m.id ? null : m.id);
    if (!m.isRead) {
      await fetch(`/api/admin/messages/${m.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
      load();
    }
  }

  async function remove(m: Message) {
    if (!window.confirm(`Delete the message from ${m.name}?`)) return;
    await fetch(`/api/admin/messages/${m.id}`, { method: "DELETE" });
    load();
  }

  const unread = messages.filter((m) => !m.isRead).length;

  return (
    <div>
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Inbox</h1>
      <p className="mt-1 max-w-xl text-neutral-600">
        Contact-form messages from the website. {loading ? "Loading…" : unread > 0 ? `${unread} unread.` : "All read."} Messages are
        always saved here; email copies also arrive once the free Resend key is added (see README).
      </p>

      {error && (
        <p className="mt-5 rounded-xl border border-red-600/40 bg-red-50 px-4 py-3 font-medium text-red-900">{error}</p>
      )}

      <div className="mt-6 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-neutral-200">
        {loading ? (
          <p className="px-6 py-10 text-neutral-500">Loading…</p>
        ) : messages.length === 0 ? (
          <p className="px-6 py-10 text-neutral-500">No messages yet.</p>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {messages.map((m) => (
              <li key={m.id} className={m.isRead ? "" : "bg-[#c8f31d]/10"}>
                <button type="button" onClick={() => open(m)} className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition hover:bg-neutral-50 sm:px-6">
                  <div className="min-w-0">
                    <p className={`truncate ${m.isRead ? "font-medium" : "font-black"}`}>
                      {m.name} <span className="font-normal text-neutral-500">· {m.email}</span>
                    </p>
                    <p className="truncate text-sm text-neutral-500">{m.subject || "(no subject)"}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        m.emailSent ? "bg-emerald-100 text-emerald-800" : "bg-neutral-100 text-neutral-500"
                      }`}
                      title={m.emailSent ? "Email copy was sent via Resend" : "Saved here only — no email key configured yet"}
                    >
                      {m.emailSent ? "emailed" : "inbox only"}
                    </span>
                    <span className="text-sm text-neutral-400">
                      {new Date(m.createdAt).toLocaleString("en-GB", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </button>
                {openId === m.id && (
                  <div className="px-6 pb-6">
                    <p className="rounded-2xl bg-neutral-50 p-5 leading-relaxed whitespace-pre-wrap ring-1 ring-neutral-100">{m.body}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <a
                        href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "your message"}`)}`}
                        className="rounded-full bg-neutral-950 px-5 py-2 text-sm font-semibold text-white transition hover:opacity-80"
                      >
                        Reply by email
                      </a>
                      <button
                        type="button"
                        onClick={() => toggleRead(m)}
                        className="rounded-full border border-neutral-300 px-5 py-2 text-sm font-semibold transition hover:border-neutral-900"
                      >
                        Mark {m.isRead ? "unread" : "read"}
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(m)}
                        className="rounded-full border border-red-300 px-5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-600 hover:text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
