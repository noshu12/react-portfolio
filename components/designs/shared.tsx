"use client";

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
    color: "#ea580c",
    blurb:
      "Complete products, not demos: marketplaces with escrow payments, admin panels, APIs and interfaces people can actually use every day.",
    points: ["React & Next.js", "Node.js REST APIs", "MongoDB & PostgreSQL", "Admin panels & dashboards"],
  },
  {
    name: "Data Engineering",
    color: "#0d9488",
    blurb:
      "Pipelines that move and model data reliably — from satellite imagery and APIs into warehouses that reporting can trust.",
    points: ["Python & SQL", "Apache Airflow ETL", "Snowflake & Databricks", "Google Earth Engine"],
  },
];

export function fieldColor(category: string): string {
  return FIELD_INFO.find((f) => f.name === category)?.color ?? "#334155";
}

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
  numberClassName = "text-5xl font-black tracking-tight",
  labelClassName = "mt-1 text-xs font-bold tracking-[0.2em] uppercase opacity-70",
  subClassName = "mt-0.5 text-[11px] opacity-55",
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
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={project.imageUrl}
        alt={project.title}
        className={`object-cover ${className}`}
        loading="lazy"
      />
    );
  }
  // No uploaded image/video yet: show the project's animated diagram.
  return <ProjectAnimation project={project} className={className} dark={dark} />;
}

/** True only for a real repo/site URL — a bare profile root such as
 * https://github.com/noshu12 is not a project link and is hidden. */
function isRealProjectUrl(url: string): boolean {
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
  return (
    <div
      className={`hover-media group/media relative overflow-hidden ${className}`}
      style={{ ["--hm-accent" as string]: accent }}
    >
      <div className="hover-media-inner h-full w-full">
        <ProjectMedia project={project} dark={dark} className="h-full w-full" />
      </div>
      <span className="hover-media-shine" aria-hidden="true" />
      <span
        className="hover-media-badge pointer-events-none absolute bottom-3 left-3 z-10 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] uppercase"
        style={{ background: accent, color: "#050b24" }}
        aria-hidden="true"
      >
        ▶ {label}
      </span>
    </div>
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
    <div className={`flex flex-wrap gap-4 ${className}`}>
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
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong. Please try again.");
      setState("sent");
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
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className={labelClass}>Your name</label>
          <input id="cf-name" name="name" required className={inputClass} placeholder="Full name" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="cf-email" className={labelClass}>Your email</label>
          <input id="cf-email" name="email" type="email" required className={inputClass} placeholder="you@example.com" autoComplete="email" />
        </div>
      </div>
      <div>
        <label htmlFor="cf-subject" className={labelClass}>Subject</label>
        <input id="cf-subject" name="subject" className={inputClass} placeholder="What is this about?" />
      </div>
      <div>
        <label htmlFor="cf-body" className={labelClass}>Message</label>
        <textarea id="cf-body" name="body" required rows={5} className={inputClass} placeholder="Write your message…" />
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
        const p = Math.max(0, Math.min(1, (now - start) / 1400));
        setShown(Math.max(0, Math.round(value * (1 - Math.pow(1 - p, 3)))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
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

/** Scramble-decode word (Cinematic hero). */
export function ScrambleWord({ words, className = "" }: { words: string[]; className?: string }) {
  const [text, setText] = useState(words[0]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/@";
    let idx = 0;
    let raf = 0;
    const run = () => {
      idx = (idx + 1) % words.length;
      const target = words[idx];
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 650);
        const settled = Math.floor(target.length * p);
        setText(target.split("").map((c, i) => (i < settled || c === " " ? c : chars[Math.floor(Math.random() * chars.length)])).join(""));
        if (p < 1) raf = requestAnimationFrame(tick); else setText(target);
      };
      raf = requestAnimationFrame(tick);
    };
    const t = setInterval(run, 2800);
    return () => { clearInterval(t); cancelAnimationFrame(raf); };
  }, [words]);
  return <span className={className}>{text}</span>;
}

/** Typewriter line with blinking caret (Retro Terminal hero). */
export function Typewriter({ words, className = "" }: { words: string[]; className?: string }) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setText(words[0]); return; }
    let word = 0, pos = 0, deleting = false, timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const current = words[word];
      pos += deleting ? -1 : 1;
      setText(current.slice(0, pos));
      let delay = deleting ? 34 : 68;
      if (!deleting && pos === current.length) { delay = 1700; deleting = true; }
      else if (deleting && pos === 0) { deleting = false; word = (word + 1) % words.length; delay = 350; }
      timer = setTimeout(step, delay);
    };
    timer = setTimeout(step, 300);
    return () => clearTimeout(timer);
  }, [words]);
  return (
    <span className={className}>
      {text}
      <span className="blink-caret" aria-hidden="true">▌</span>
    </span>
  );
}

const DESIGN_PREVIEWS = [
  { name: "Swiss Grid", bg: "#ffffff", fg: "#000000", accent: "#e30613", font: "font-grotesk" },
  { name: "Brutalist", bg: "#ffffff", fg: "#000000", accent: "#000000", font: "font-sans" },
  { name: "Retro Terminal", bg: "#03120a", fg: "#33ff66", accent: "#33ff66", font: "font-mono" },
  { name: "Paper Collage", bg: "#f6ecd7", fg: "#2b2118", accent: "#ef476f", font: "font-serif" },
  { name: "Cream Editorial", bg: "#f2eee1", fg: "#1c1a14", accent: "#ea580c", font: "font-sans" },
  { name: "Bento Pop", bg: "#ffe45e", fg: "#000000", accent: "#ff70a6", font: "font-sans" },
  { name: "Cinematic Navy", bg: "#050b24", fg: "#ffffff", accent: "#c8f31d", font: "font-grotesk" },
];

/**
 * Bottom section: previews of all 7 designs in an auto horizontal
 * scrolling strip. Clicking a card switches the whole site to that
 * design (DesignSwitcher listens for the event).
 */
export function DesignPreviewStrip({ dark = false }: { dark?: boolean }) {
  const cards = [...DESIGN_PREVIEWS, ...DESIGN_PREVIEWS];
  return (
    <section aria-label="All seven designs" className="overflow-hidden py-14">
      <div className="mx-auto mb-7 flex max-w-7xl flex-wrap items-end justify-between gap-3 px-5 sm:px-8">
        <h2 className="text-3xl font-black tracking-tight uppercase sm:text-5xl">
          7 designs, one site
        </h2>
        <p className={`font-mono text-xs tracking-[0.25em] uppercase ${dark ? "text-white/60" : "opacity-60"}`}>
          Tap a preview to switch →
        </p>
      </div>
      <div className="preview-strip overflow-hidden">
        <div className="preview-track flex w-max gap-5 px-5">
          {cards.map((d, i) => {
            const index = i % DESIGN_PREVIEWS.length;
            return (
              <button
                key={i}
                type="button"
                aria-label={`Switch to design ${index + 1}: ${d.name}`}
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("switch-design", { detail: index }))
                }
                className="group w-64 shrink-0 overflow-hidden rounded-2xl text-left shadow-lg ring-1 ring-black/15 transition duration-300 hover:-translate-y-1.5 sm:w-72"
                style={{ background: d.bg, color: d.fg }}
              >
                <span className="block p-5">
                  <span className="flex items-center justify-between font-mono text-[10px] tracking-[0.25em] uppercase opacity-70">
                    <span>Design {index + 1}/7</span>
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.accent }} />
                  </span>
                  <span className={`mt-4 block text-[26px] leading-[0.92] font-black tracking-tighter uppercase ${d.font}`}>
                    Noushad
                    <br />
                    Alam<span style={{ color: d.accent }}>.</span>
                  </span>
                  <span className="mt-4 block h-1.5 w-16" style={{ background: d.accent }} />
                  <span className="mt-3 block text-[11px] leading-relaxed opacity-70">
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
                  style={{ background: d.accent, color: d.name === "Cinematic Navy" || d.name === "Bento Pop" || d.name === "Retro Terminal" ? "#050b24" : "#ffffff" }}
                >
                  {d.name} →
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
