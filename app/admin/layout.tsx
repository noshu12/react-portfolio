"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  ["Dashboard", "/admin"],
  ["Projects", "/admin/projects"],
  ["Skills", "/admin/skills"],
  ["Experience", "/admin/experience"],
  ["Education", "/admin/education"],
  ["Certifications", "/admin/certifications"],
  ["Site Content", "/admin/content"],
  ["Inbox", "/admin/inbox"],
] as const;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const [authed, setAuthed] = useState(false);
  const [adminName, setAdminName] = useState("Portfolio");
  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    if (isLogin) return;
    fetch("/api/admin/session")
      .then(async (res) => {
        const session = await res.json().catch(() => ({ admin: false }));
        if (!session.admin) {
          router.replace("/admin/login");
          return;
        }
        setAuthed(true);
        const settings = await fetch("/api/admin/settings").then((r) => r.json()).catch(() => ({}));
        if (settings?.name) setAdminName(settings.name);
        const rows = await fetch("/api/admin/messages").then((r) => r.json()).catch(() => []);
        if (Array.isArray(rows)) setUnread(rows.filter((m: { isRead: boolean }) => !m.isRead).length);
      })
      .catch(() => undefined);
  }, [isLogin, pathname, router]);

  if (isLogin) return <>{children}</>;
  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-100 font-mono text-sm tracking-widest text-neutral-500 uppercase" role="status">
        Checking session…
      </div>
    );
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-neutral-100 text-neutral-900 lg:flex">
      <aside className="bg-neutral-950 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between px-5 py-5">
          <div>
            <p className="font-black tracking-tight uppercase">{adminName}</p>
            <p className="font-mono text-[11px] tracking-[0.25em] text-white/50 uppercase">Admin panel</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-full border border-white/30 px-4 py-1.5 text-sm font-medium transition hover:bg-white hover:text-black lg:hidden"
          >
            Log out
          </button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:overflow-visible lg:px-3">
          {NAV.map(([label, href]) => {
            const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap transition ${
                  active ? "bg-white text-black" : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                {label}
                {label === "Inbox" && unread > 0 && (
                  <span className="rounded-full bg-[#c8f31d] px-2 py-0.5 text-xs font-black text-black">{unread}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto hidden p-5 lg:block">
          <Link href="/" className="mb-3 block text-sm text-white/70 underline underline-offset-4 hover:text-white">
            View website ↗
          </Link>
          <button
            type="button"
            onClick={logout}
            className="w-full rounded-full border border-white/30 px-4 py-2 text-sm font-medium transition hover:bg-white hover:text-black"
          >
            Log out
          </button>
        </div>
      </aside>
      {/* flex-1 + min-w-0: main takes only the space left beside the
          sidebar. w-full here made main 100% wide PLUS the 256px sidebar,
          pushing "+ Add new" and the cards off the right edge. */}
      <main className="mx-auto w-full max-w-5xl min-w-0 flex-1 px-5 py-8 sm:px-8">{children}</main>
    </div>
  );
}
