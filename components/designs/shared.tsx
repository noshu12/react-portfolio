"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProjectData, SiteData } from "@/lib/types";
import ProjectAnimation from "./ProjectAnimation";

export const FIELD_INFO = [
  {
    name: "Blockchain",
    color: "#7c3aed",
    blurb:
      "Smart contracts that hold real logic: tokens, marketplaces, multisig, upgradeable systems and cross-chain bridges — tested with Foundry and proven on testnets.",
    points: ["Solidity & Foundry", "ERC-20 / ERC-721", "Chainlink CCIP & VRF", "UUPS upgradeable contracts"],
  },
  {
    name: "Full-Stack",
    color: "#c2410c",
    blurb:
      "Complete products, not demos: marketplaces with escrow payments, admin panels, APIs and interfaces people can actually use every day.",
    points: ["React & Next.js", "Node.js REST APIs", "MongoDB & PostgreSQL", "Admin panels & dashboards"],
  },
  {
    name: "Data Engineering",
    color: "#0f766e",
    blurb:
      "Pipelines that move and model data reliably — from satellite imagery and APIs into warehouses that reporting can trust.",
    points: ["Python & SQL", "Apache Airflow ETL", "Snowflake & Databricks", "Google Earth Engine"],
  },
];

/** The one stats set shown in every design. The two 152s are both real:
 * 152 passing smart-contract tests, and (labelled in the KUCIP project
 * text) 152 satellite-checked planting points. */
export const STATS = [
  { value: 6, label: "Selected projects", sub: "selected work" },
  { value: 3, label: "Fields", sub: "blockchain · full-stack · data" },
  { value: 21, label: "Smart contracts", sub: "deployed & tested" },
  { value: 152, label: "Passing tests", sub: "smart-contract test suite" },
];

export function StatsRow({
  className = "",
  itemClassName = "",
  numberClassName = "text-[28px] font-black tracking-tight sm:text-5xl",
  labelClassName = "mt-1 text-xs font-bold tracking-[0.2em] uppercase opacity-80",
  subClassName = "mt-0.5 text-[11px] opacity-75",
}: {
  className?: string;
  itemClassName?: string;
  numberClassName?: string;
  labelClassName?: string;
  subClassName?: string;
}) {
  return (
    <div className={`grid grid-cols-2 md:grid-cols-4 ${className}`}>
      {STATS.map((st) => (
        <div key={st.label} className={itemClassName}>
          <p className={numberClassName}>
            <AnimatedCounter value={st.value} />
          </p>
          <p className={labelClassName}>{st.label}</p>
          <p className={subClassName}>{st.sub}</p>
        </div>
      ))}
    </div>
  );
}

/** Always-visible Download CV. Uploaded CV (admin) wins; otherwise the
 * generated CV at /api/cv is served. Never hidden. */
export function CvButton({
  data,
  className = "",
  label = "Download CV",
}: {
  data: SiteData;
  className?: string;
  label?: string;
}) {
  const href = data.settings.cvUrl || "/api/cv";
  return (
    <a href={href} download className={className}>
      {label} ↓
    </a>
  );
}

/** Mobile menu for designs whose nav is hidden below md. */
export function MobileNav({
  links,
  buttonClassName = "border-2 border-current px-3 py-1.5 text-sm font-bold uppercase md:hidden",
  panelClassName = "bg-white text-black shadow-xl ring-1 ring-black/20",
}: {
  links: [string, string][];
  buttonClassName?: string;
  panelClassName?: string;
}) {
  return (
    <details className="relative md:hidden">
      <summary className={`cursor-pointer list-none ${buttonClassName}`} aria-label="Open menu">
        Menu ☰
      </summary>
      <nav className={`absolute right-0 z-40 mt-2 grid min-w-44 gap-1 p-3 ${panelClassName}`}>
        {links.map(([label, href]) => (
          <a key={href} href={href} className="px-2 py-1.5 font-semibold uppercase hover:opacity-60">
            {label}
          </a>
        ))}
      </nav>
    </details>
  );
}

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add("is-visible");
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function embedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

/** Project image / video / designed placeholder (never a broken box). */
export function ProjectMedia({
  project,
  className = "",
  dark = false,
}: {
  project: ProjectData;
  className?: string;
  dark?: boolean;
}) {
  if (project.videoUrl) {
    const embed = embedUrl(project.videoUrl);
    if (embed) {
      return (
        <div className={`relative overflow-hidden ${className}`}>
          <iframe
            src={embed}
            title={`${project.title} video`}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
      );
    }
    return (
      <video
        src={project.videoUrl}
        className={`object-cover ${className}`}
        controls
        preload="metadata"
        playsInline
      />
    );
  }
  if (project.imageUrl) {
    if (project.imageUrl.startsWith("http://")) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.imageUrl} alt={project.title} className={`object-cover ${className}`} loading="lazy" />
      );
    }
    return (
      <Image
        src={project.imageUrl}
        alt={project.title}
        width={1200}
        height={750}
        sizes="(max-width: 640px) 92vw, (max-width: 1152px) 50vw, 640px"
        className={`object-cover ${className}`}
      />
    );
  }
  // No uploaded image/video yet: show the project's animated diagram.
  return <ProjectAnimation project={project} className={className} dark={dark} />;
}

/** True only for a real repo/site URL — a bare profile root such as
 * https://github.com/noshu12 is not a project link and is hidden. */
export function isRealProjectUrl(url: string): boolean {
  if (!url) return false;
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean);
    if (u.hostname === "github.com" && parts.length < 2) return false;
    return true;
  } catch {
    return false;
  }
}

/** Portrait via next/image (responsive sizes, priority for hero LCP).
 * Plain http:// sources fall back to <img> (not in remotePatterns). */
export function PortraitImage({
  src,
  alt,
  className = "",
  sizes = "(max-width: 640px) 230px, (max-width: 1024px) 300px, 360px",
  priority = false,
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  style?: React.CSSProperties;
}) {
  if (src.startsWith("http://")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={className} style={style} loading={priority ? "eager" : "lazy"} />
    );
  }
  return (
    <Image src={src} alt={alt} width={720} height={900} sizes={sizes} priority={priority} className={className} style={style} />
  );
}

/** Where a card click goes: live site first, code as fallback.
 * Only real project URLs (bare GitHub profile roots excluded). */
export function projectHref(project: ProjectData): string {
  if (isRealProjectUrl(project.liveUrl)) return project.liveUrl;
  if (isRealProjectUrl(project.codeUrl)) return project.codeUrl;
  return "";
}

/**
 * Project title as the card's main link. With `stretched` (default) its
 * ::after covers the nearest positioned ancestor (the card / archive
 * row), so clicking anywhere on the card — diagram included — opens
 * the project in a new tab. ProjectLinks sits above it (z-index), so
 * Live/Code stay separately clickable; no nested anchors. Keyboard:
 * this link is the tab stop; the diagram link is mouse-only.
 */
export function ProjectTitleLink({
  project,
  className = "",
  stretched = true,
  children,
}: {
  project: ProjectData;
  className?: string;
  stretched?: boolean;
  children?: React.ReactNode;
}) {
  const href = projectHref(project);
  const label = children ?? project.title;
  if (!href) return <span className={className}>{label}</span>;
  const kind = isRealProjectUrl(project.liveUrl) ? "live site" : "code";
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Open ${project.title} (${kind}, new tab)`}
      className={`${stretched ? "project-stretched-link " : ""}hover:underline hover:underline-offset-4 ${className}`}
    >
      {label}
    </a>
  );
}

/**
 * Project media with the preview-style hover reveal: the animated
 * diagram / picture sits calm, then on hover, tap (focus) or keyboard
 * focus it scales in with a clip sweep, shine pass and a live badge.
 * Fixed aspect box — no layout jump, no overlap.
 */
export function HoverMedia({
  project,
  dark = false,
  className = "",
  accent = "#c8f542",
  label = "Hover — live visual",
}: {
  project: ProjectData;
  dark?: boolean;
  className?: string;
  accent?: string;
  label?: string;
}) {
  const href = project.videoUrl ? "" : projectHref(project);
  const inner = (
    <>
      <div className="hover-media-inner h-full w-full">
        <ProjectMedia project={project} dark={dark} className="h-full w-full" />
      </div>
      <span className="hover-media-shine" aria-hidden="true" />
      <span
        className="hover-media-badge pointer-events-none absolute top-2 right-2 z-10 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.14em] uppercase"
        style={{ background: accent, color: "#050b24" }}
        aria-hidden="true"
      >
        ▶ {label}
      </span>
    </>
  );
  const cls = `hover-media group/media relative block overflow-hidden ${className}`;
  const style = { ["--hm-accent" as string]: accent };
  if (!href) {
    return (
      <div className={cls} style={style}>
        {inner}
      </div>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      tabIndex={-1}
      aria-hidden="true"
      className={cls}
      style={style}
    >
      {inner}
    </a>
  );
}

export function ProjectLinks({
  project,
  className = "",
}: {
  project: ProjectData;
  className?: string;
}) {
  const live = isRealProjectUrl(project.liveUrl) ? project.liveUrl : "";
  const code = isRealProjectUrl(project.codeUrl) ? project.codeUrl : "";
  if (!live && !code) return null;
  return (
    <div className={`project-links relative z-[2] flex flex-wrap gap-4 ${className}`}>
      {live && (
        <a href={live} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:opacity-70">
          Live site ↗
        </a>
      )}
      {code && (
        <a href={code} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:opacity-70">
          View code ↗
        </a>
      )}
    </div>
  );
}

export function SocialLinks({ data, className = "" }: { data: SiteData; className?: string }) {
  const s = data.settings;
  const links = [
    s.github ? { label: "GitHub", href: s.github } : null,
    s.linkedin ? { label: "LinkedIn", href: s.linkedin } : null,
    s.twitter ? { label: "Twitter", href: s.twitter } : null,
    s.email ? { label: "Email", href: `mailto:${s.email}` } : null,
  ].filter(Boolean) as { label: string; href: string }[];
  return (
    <div className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
      {links.map((l) => (
        <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="hover:opacity-70">
          {l.label} ↗
        </a>
      ))}
    </div>
  );
}

export function ContactForm({
  inputClass = "w-full rounded-lg border border-black/15 bg-white px-4 py-3 text-black placeholder:text-black/40 outline-none focus:border-black/50",
  buttonClass = "rounded-full bg-black px-8 py-3 font-semibold text-white transition hover:opacity-85 disabled:opacity-50",
  labelClass = "mb-1.5 block text-sm font-medium",
}: {
  inputClass?: string;
  buttonClass?: string;
  labelClass?: string;
}) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  // Typed draft survives design switches (each design remounts its own
  // form): fields are controlled and mirrored to sessionStorage, so
  // switching designs — or a reload in the same tab — never loses text.
  const [fields, setFields] = useState({ name: "", email: "", subject: "", body: "" });
  const setField = (key: keyof typeof fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...fields, [key]: e.target.value };
    setFields(next);
    try { sessionStorage.setItem("portfolio-contact-draft", JSON.stringify(next)); } catch { /* private mode */ }
  };
  // Anti-spam: mount time sent with the payload; the API silently
  // accepts (and drops) submissions that arrive implausibly fast.
  const startedAtRef = useRef(0);
  useEffect(() => {
    startedAtRef.current = Date.now();
    try {
      const saved = sessionStorage.getItem("portfolio-contact-draft");
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<typeof fields>;
        setFields({
          name: parsed.name ?? "",
          email: parsed.email ?? "",
          subject: parsed.subject ?? "",
          body: parsed.body ?? "",
        });
      }
    } catch { /* private mode / bad JSON: start empty */ }
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          subject: fd.get("subject"),
          body: fd.get("body"),
          website: fd.get("website") ?? "",
          startedAt: startedAtRef.current,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong. Please try again.");
      setState("sent");
      setFields({ name: "", email: "", subject: "", body: "" });
      try { sessionStorage.removeItem("portfolio-contact-draft"); } catch { /* private mode */ }
      form.reset();
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (state === "sent") {
    return (
      <div className="rounded-xl border border-emerald-600/40 bg-emerald-500/10 px-5 py-4">
        <p className="font-semibold">Message sent. Thank you.</p>
        <p className="mt-1 text-sm opacity-80">It has been saved and I will reply to your email.</p>
        <button type="button" onClick={() => setState("idle")} className="mt-3 text-sm underline underline-offset-4">
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative grid gap-4">
      {/* Honeypot: hidden from people, tempting to bots. Absolutely
          positioned so it causes no layout shift. */}
      <div aria-hidden="true" className="pointer-events-none absolute top-auto -left-[9999px] h-px w-px overflow-hidden opacity-0">
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className={labelClass}>Your name</label>
          <input id="cf-name" name="name" required className={inputClass} placeholder="Full name" autoComplete="name" value={fields.name} onChange={setField("name")} />
        </div>
        <div>
          <label htmlFor="cf-email" className={labelClass}>Your email</label>
          <input id="cf-email" name="email" type="email" required className={inputClass} placeholder="you@example.com" autoComplete="email" value={fields.email} onChange={setField("email")} />
        </div>
      </div>
      <div>
        <label htmlFor="cf-subject" className={labelClass}>Subject</label>
        <input id="cf-subject" name="subject" className={inputClass} placeholder="What is this about?" value={fields.subject} onChange={setField("subject")} />
      </div>
      <div>
        <label htmlFor="cf-body" className={labelClass}>Message</label>
        <textarea id="cf-body" name="body" required rows={5} className={inputClass} placeholder="Write your message…" value={fields.body} onChange={setField("body")} />
      </div>
      {state === "error" && <p className="text-sm font-medium text-red-600">{error}</p>}
      <div>
        <button type="submit" disabled={state === "sending"} className={buttonClass}>
          {state === "sending" ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}

/** Number that counts up when it scrolls into view. */
export function AnimatedCounter({ value, suffix = "", className = "" }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(value); return; }
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.max(0, Math.min(1, (now - start) / 650));
        setShown(Math.max(0, Math.round(value * (1 - Math.pow(1 - p, 3)))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.05, rootMargin: "0px 0px 15% 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);
  return <span ref={ref} className={className}>{shown}{suffix}</span>;
}

/** Word that swaps with a rolling animation (Cream hero). */
export function RotatingWord({ words, className = "" }: { words: string[]; className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % words.length), 2600);
    return () => clearInterval(t);
  }, [words.length]);
  return <span key={i} className={`word-swap ${className}`}>{words[i]}</span>;
}

const DESIGN_PREVIEWS = [
  { name: "Swiss Grid", bg: "#ffffff", fg: "#000000", accent: "#e30613", accentText: "#ffffff", font: "font-grotesk" },
  { name: "Brutalist", bg: "#ffffff", fg: "#000000", accent: "#000000", accentText: "#ffffff", font: "font-sans" },
  { name: "Retro Terminal", bg: "#03120a", fg: "#33ff66", accent: "#33ff66", accentText: "#03120a", font: "font-mono" },
  { name: "Paper Collage", bg: "#f6ecd7", fg: "#2b2118", accent: "#ef476f", accentText: "#2b2118", font: "font-serif" },
  { name: "Cream Editorial", bg: "#f2eee1", fg: "#1c1a14", accent: "#ea580c", accentText: "#1c1a14", font: "font-sans" },
  { name: "Bento Pop", bg: "#ffe45e", fg: "#000000", accent: "#ff70a6", accentText: "#000000", font: "font-sans" },
  { name: "Cinematic Navy", bg: "#050b24", fg: "#ffffff", accent: "#c8f31d", accentText: "#050b24", font: "font-grotesk" },
];

/**
 * Bottom section: previews of all 7 designs in a horizontal strip.
 * Starts aligned (first card fully visible), auto-advances one card at
 * a time with scroll-snap so a card is never left permanently cut,
 * pauses while dragging / touching / focused, resumes after release, and loops back to the start. Mouse drag and native touch scroll both move it; a drag past a small threshold does not trigger the card click.
 * Clicking a card switches the whole site to that design
 * (DesignSwitcher listens for the event).
 */
export function DesignPreviewStrip({ dark = false }: { dark?: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  // Auto-advance pauses while ANY of these hold: pointer hovering the
  // strip itself, keyboard focus inside it, or a recent drag/touch.
  // The drag pause is a timestamp, never a boolean that can stick:
  // releasing the pointer outside the strip used to leave the old
  // boolean set forever and auto-scroll never resumed.
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const pausedUntilRef = useRef(0);
  const lastAdvanceRef = useRef(0);
  const dragRef = useRef<{ pointerId: number; startX: number; startScroll: number; moved: boolean; lastX: number; lastT: number; velocity: number } | null>(null);
  const suppressClickRef = useRef(false);
  const inertiaRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    lastAdvanceRef.current = Date.now();
    const timer = setInterval(() => {
      const el = scrollRef.current;
      if (!el || document.hidden) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const now = Date.now();
      if (hoverRef.current || focusRef.current || now < pausedUntilRef.current) return;
      if (now - lastAdvanceRef.current < 3200) return;
      lastAdvanceRef.current = now;
      const card = el.querySelector<HTMLElement>("[data-preview-card]");
      const step = card ? card.offsetWidth + 20 : 300;
      const max = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= max - 8) el.scrollTo({ left: 0, behavior: "smooth" });
      else el.scrollBy({ left: step, behavior: "smooth" });
    }, 400);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => () => {
    if (inertiaRef.current) cancelAnimationFrame(inertiaRef.current);
  }, []);
  const pauseNow = () => {
    // Safety cap: even if the release is somehow never seen, the
    // strip recovers on its own instead of pausing forever.
    pausedUntilRef.current = Date.now() + 15000;
  };
  const resumeSoon = (delay = 3500) => {
    const until = Date.now() + delay;
    pausedUntilRef.current = until;
    // Advance as soon as the pause ends, not up to one full
    // auto-advance interval later.
    lastAdvanceRef.current = until - 3200;
  };
  const resumeQuickly = () => {
    // Hover/focus ended: move again shortly, not a full interval later.
    lastAdvanceRef.current = Math.min(lastAdvanceRef.current, Date.now() - 2400);
  };
  const stopInertia = () => {
    if (inertiaRef.current) cancelAnimationFrame(inertiaRef.current);
    inertiaRef.current = null;
  };
  const startInertia = (velocity: number) => {
    const el = scrollRef.current;
    if (!el || Math.abs(velocity) < 0.05 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let v = Math.max(-2.5, Math.min(2.5, velocity));
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(32, now - last);
      last = now;
      el.scrollLeft -= v * dt;
      v *= Math.pow(0.94, dt / 16.7);
      if (Math.abs(v) > 0.02) inertiaRef.current = requestAnimationFrame(tick);
      else inertiaRef.current = null;
    };
    inertiaRef.current = requestAnimationFrame(tick);
  };
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pauseNow();
    stopInertia();
    if (e.pointerType === "touch") return; // native touch scroll handles it
    const el = scrollRef.current;
    if (!el || e.button !== 0) return;
    dragRef.current = { pointerId: e.pointerId, startX: e.clientX, startScroll: el.scrollLeft, moved: false, lastX: e.clientX, lastT: performance.now(), velocity: 0 };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const el = scrollRef.current;
    if (!drag || !el || e.pointerId !== drag.pointerId) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      setDragging(true);
      try { el.setPointerCapture(e.pointerId); } catch { /* noop */ }
    }
    if (!drag.moved) return;
    e.preventDefault();
    const now = performance.now();
    const dt = Math.max(1, now - drag.lastT);
    drag.velocity = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX;
    drag.lastT = now;
    el.scrollLeft = drag.startScroll - dx;
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") { resumeSoon(3500); return; }
    const drag = dragRef.current;
    if (drag && e.pointerId === drag.pointerId) {
      if (drag.moved) {
        suppressClickRef.current = true;
        setTimeout(() => { suppressClickRef.current = false; }, 80);
        startInertia(drag.velocity);
      }
      dragRef.current = null;
      setDragging(false);
    }
    resumeSoon(3500);
  };
  // A press that starts on the strip can end anywhere (released
  // outside, window blurred); listen globally so the pause always
  // gets its resume scheduled.
  useEffect(() => {
    const onWindowPointerEnd = () => {
      if (pausedUntilRef.current > Date.now() + 3500) resumeSoon(3500);
      if (dragRef.current) { dragRef.current = null; setDragging(false); }
    };
    window.addEventListener("pointerup", onWindowPointerEnd);
    window.addEventListener("pointercancel", onWindowPointerEnd);
    window.addEventListener("blur", onWindowPointerEnd);
    return () => {
      window.removeEventListener("pointerup", onWindowPointerEnd);
      window.removeEventListener("pointercancel", onWindowPointerEnd);
      window.removeEventListener("blur", onWindowPointerEnd);
    };
  }, []);
  return (
    <section
      aria-label="All seven designs"
      className="overflow-hidden py-10 sm:py-14"
    >
      <div className="mx-auto mb-6 flex max-w-7xl flex-wrap items-end justify-between gap-3 px-5 sm:px-8">
        <h2 className="text-[28px] font-black tracking-tight uppercase sm:text-5xl">
          7 designs, one site
        </h2>
        <p className={`font-mono text-xs tracking-[0.25em] uppercase sm:mr-36 ${dark ? "text-white/70" : "opacity-70"}`}>
          Drag or tap a preview to switch →
        </p>
      </div>
      <div
        ref={scrollRef}
        data-preview-scroll
        className={`preview-scroll overflow-x-auto ${dragging ? "preview-dragging" : ""}`}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") hoverRef.current = true; }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          hoverRef.current = false;
          resumeQuickly();
        }}
        onFocus={(e) => { focusRef.current = (e.target as HTMLElement).matches(":focus-visible"); }}
        onBlur={(e) => {
          if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
          focusRef.current = false;
          resumeQuickly();
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (suppressClickRef.current) { e.preventDefault(); e.stopPropagation(); }
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        <div className="flex w-max gap-5 px-5 sm:px-8">
          {DESIGN_PREVIEWS.map((d, index) => (
            <button
              key={d.name}
              type="button"
              data-preview-card
              aria-label={`Switch to design ${index + 1}: ${d.name}`}
              onClick={() =>
                window.dispatchEvent(new CustomEvent("switch-design", { detail: index }))
              }
              className="preview-card group w-60 shrink-0 overflow-hidden rounded-2xl text-left shadow-lg ring-1 ring-black/15 transition duration-300 hover:-translate-y-1.5 sm:w-72"
              style={{ background: d.bg, color: d.fg }}
            >
              <span className="block p-5">
                <span className="flex items-center justify-between font-mono text-[10px] tracking-[0.25em] uppercase opacity-80">
                  <span>Design {index + 1}/7</span>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.accent }} />
                </span>
                <span className={`mt-4 block text-[26px] leading-[0.92] font-black tracking-tighter uppercase ${d.font}`}>
                  Noushad
                  <br />
                  Alam<span style={{ color: d.accent }}>.</span>
                </span>
                <span className="mt-4 block h-1.5 w-16" style={{ background: d.accent }} />
                <span className="mt-3 block text-[11px] leading-relaxed opacity-80">
                  Blockchain · Full-Stack · Data Engineering
                </span>
                <span className="mt-5 flex gap-1.5" aria-hidden="true">
                  {[0, 1, 2].map((n) => (
                    <span key={n} className="h-7 flex-1 rounded-md opacity-25" style={{ background: d.fg }} />
                  ))}
                </span>
              </span>
              <span
                className="block px-5 py-3 font-mono text-xs font-bold tracking-[0.2em] uppercase transition group-hover:opacity-80"
                style={{ background: d.accent, color: d.accentText }}
              >
                {d.name} →
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
