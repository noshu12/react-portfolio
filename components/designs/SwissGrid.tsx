"use client";

import { useLayoutEffect, useRef, useState } from "react";

import type { SiteData } from "@/lib/types";
import { displayName, getFields, marqueeWords, settingText } from "@/lib/site-dynamic";
import { splitLines, splitList } from "@/lib/types";
import {
  ContactForm,
  CvButton,
  DesignPreviewStrip,
  HoverMedia,
  MobileNav,
  PortraitImage,
  ProjectLinks,
  ProjectTitleLink,
  Reveal,
  SocialLinks,
  StatsRow,
} from "./shared";

const RED = "#e30613";
const NAV: [string, string][] = [
  ["Work", "#work"],
  ["Fields", "#fields"],
  ["About", "#about"],
  ["Record", "#record"],
  ["Contact", "#contact"],
];
/* Equal 6 / 6 project boxes: same width, diagram height and
   bottom-aligned tags/links in every row. */
const SPANS = Array.from({ length: 6 }, () => "lg:col-span-6");

function SplitWord({ text, className = "", style }: { text: string; className?: string; style?: React.CSSProperties }) {
  return (
    <span className={className} style={style} aria-hidden="true">
      {text.split("").map((ch, i) => (
        <span key={i} className="swiss-letter inline-block">{ch}</span>
      ))}
    </span>
  );
}

function SecHead({
  index,
  title,
  note,
  dark = false,
}: {
  index: string;
  title: React.ReactNode;
  note: string;
  dark?: boolean;
}) {
  return (
    <Reveal>
      <div
        className={`flex flex-wrap items-baseline gap-x-5 gap-y-2 border-t-[3px] pt-4 ${
          dark ? "border-white" : "border-[#111111]"
        }`}
      >
        <span className="text-sm font-black tracking-widest" style={{ color: RED }}>
          {index}
        </span>
        <h2 className="text-[clamp(1.875rem,5.4vw,4.5rem)] leading-[0.95] font-black tracking-[-0.03em] uppercase">
          {title}
        </h2>
        <p
          className={`ml-auto hidden max-w-[26ch] text-right text-xs leading-relaxed font-bold tracking-[0.18em] uppercase sm:block ${
            dark ? "text-white/60" : "text-black/55"
          }`}
        >
          {note}
        </p>
      </div>
    </Reveal>
  );
}

export default function SwissGrid({ data, entryKey = 0 }: { data: SiteData; entryKey?: number }) {
  const rootRef = useRef<HTMLElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [loaderGone, setLoaderGone] = useState(false);

  /* Cinematic-style entry, Swiss dress: 0-100% counter preloader on first
     load and EVERY switch into Swiss. DesignSwitcher remounts this
     component with a fresh key + entryKey on every switch (incl. 7 -> 1),
     and this effect also re-runs on entryKey, resetting the loader first,
     so the counter can never be skipped. */
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    setLoaderGone(false);
    if (countRef.current) countRef.current.textContent = "0";
    if (barRef.current) barRef.current.style.width = "0%";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLoaderGone(true);
      return;
    }
    let cancelled = false;
    let raf = 0;
    const loaderEl = loaderRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const heroIn = async () => {
      const gsap = (await import("gsap")).default;
      if (cancelled) return;
      gsap.fromTo(root.querySelectorAll(".swiss-letter"),
        { yPercent: 115, rotate: 3 },
        { yPercent: 0, rotate: 0, duration: 1.05, ease: "power4.out", stagger: 0.04, clearProps: "transform" });
      gsap.fromTo(root.querySelector(".swiss-photo"),
        { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, duration: 1.1, ease: "power4.out", delay: 0.35, clearProps: "transform" });
      gsap.fromTo(root.querySelectorAll(".swiss-hero-meta, .swiss-hero-sub"),
        { opacity: 0, y: 34 },
        { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.45, clearProps: "opacity,transform" });
      gsap.fromTo(root.querySelectorAll(".swiss-bar"),
        { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, duration: 0.9, ease: "power4.out", stagger: 0.12, delay: 0.55, clearProps: "transform" });
    };
    const finishLoad = async () => {
      document.body.style.overflow = prevOverflow;
      const gsap = (await import("gsap")).default;
      if (cancelled) return;
      if (loaderRef.current) {
        gsap.to(loaderRef.current, {
          yPercent: -100, duration: 0.9, ease: "power4.inOut", delay: 0.15,
          onComplete: () => { if (!cancelled) { setLoaderGone(true); void heroIn(); } },
        });
      } else { setLoaderGone(true); void heroIn(); }
    };
    let start: number | null = null;
    const tick = (ts: number) => {
      if (cancelled) return;
      if (!start) start = ts;
      const p = Math.max(0, Math.min(1, (ts - start) / 1400));
      const n = Math.max(0, Math.min(100, Math.round((1 - Math.pow(1 - p, 3)) * 100)));
      if (countRef.current) countRef.current.textContent = String(n);
      if (barRef.current) barRef.current.style.width = `${n}%`;
      if (p < 1) raf = requestAnimationFrame(tick);
      else void finishLoad();
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true; cancelAnimationFrame(raf); document.body.style.overflow = prevOverflow;
      void import("gsap").then(({ default: gsap }) => {
        if (loaderEl) gsap.killTweensOf(loaderEl);
        gsap.killTweensOf(root.querySelectorAll(".swiss-letter, .swiss-photo, .swiss-hero-meta, .swiss-hero-sub, .swiss-bar"));
      }).catch(() => {});
    };
  }, [entryKey]);

  const s = data.settings;
  const fields = getFields(data);
  const [firstName, ...restName] = displayName(data).split(" ");
  const lastName = restName.join(" ");
  const marquee = marqueeWords(data);

  return (
    <main
      ref={rootRef}
      className="overflow-x-clip bg-[#f6f6f4] font-sans text-[#111111]"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(17,17,17,0.07) 1px, transparent 1px)",
        backgroundSize: "calc(100% / 6) 100%",
      }}
    >

      {/* Entry preloader — 0-100% counter, Swiss red/white/black */}
      {!loaderGone && (
        <div
          ref={loaderRef}
          aria-hidden="true"
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-[#f6f6f4] px-5 py-6 text-[#111111] sm:px-8 sm:py-8 lg:px-16"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(17,17,17,0.07) 1px, transparent 1px)",
            backgroundSize: "calc(100% / 6) 100%",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs font-bold tracking-[0.2em] uppercase">
            <span>
              Portfolio <span style={{ color: RED }}>■</span> {new Date().getFullYear()}
            </span>
            <span className="hidden text-black/60 sm:inline">Grid. Type. Proof.</span>
            <span>Loading — 01 / 07</span>
          </div>
          <div>
            <p className="leading-[0.86] font-black tracking-[-0.035em] whitespace-nowrap uppercase">
              <span className="block text-[clamp(2.6rem,8vw,8rem)]">{firstName}</span>
              <span className="block text-[clamp(2.6rem,8vw,8rem)]" style={{ color: RED }}>
                {lastName}<span className="text-[#111111]">.</span>
              </span>
            </p>
            <div className="mt-8 grid gap-2" aria-hidden="true">
              <span className="block h-3.5 w-full bg-[#111111]" />
              <span className="block h-3.5 w-[64%]" style={{ background: RED }} />
            </div>
          </div>
          <div>
            <div className="flex items-end justify-between gap-6">
              <span className="pb-4 text-[11px] font-extrabold tracking-[0.22em] uppercase">
                Est. rigor — no shortcuts
              </span>
              <span className="leading-none font-black tracking-[-0.04em]">
                <span ref={countRef} className="text-[clamp(4.5rem,14vw,12rem)]">0</span>
                <span className="text-[clamp(2rem,6vw,5rem)]" style={{ color: RED }}>%</span>
              </span>
            </div>
            <div className="mt-4 h-3.5 w-full bg-black/15">
              <div ref={barRef} className="h-full" style={{ width: "0%", background: RED }} />
            </div>
          </div>
        </div>
      )}

      {/* Top bar — sticky, hairline cells, black-fill nav hover (preview) */}
      <header className="sticky top-0 z-40 border-b-2 border-[#111111] bg-[#f6f6f4]/95 backdrop-blur">
        <div className="mx-auto flex min-h-[60px] max-w-[1440px] items-stretch justify-between px-5 sm:px-8 lg:px-16">
          <a
            href="#top"
            className="group flex items-center gap-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e30613]"
            aria-label={`${s.name} — back to top`}
          >
            <span
              className="h-[22px] w-[22px] shrink-0 transition-transform duration-500 group-hover:rotate-90"
              style={{ background: RED }}
              aria-hidden="true"
            />
            <span className="leading-tight">
              <span className="block text-[17px] font-black tracking-tight uppercase">
                {s.name}
              </span>
              <span className="block text-[10px] font-semibold tracking-[0.22em] text-black/55 uppercase">
                Portfolio — {new Date().getFullYear()}
              </span>
            </span>
          </a>
          <nav className="hidden items-stretch md:flex" aria-label="Primary">
            {NAV.map(([label, href]) => (
              <a
                key={href}
                href={href}
                className={`group relative flex items-center overflow-hidden border-l border-black/15 px-4 text-[13px] font-bold tracking-[0.14em] uppercase focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#e30613] lg:px-5 ${
                  label === "Contact" ? "border-l-0 text-white" : ""
                }`}
                style={label === "Contact" ? { background: RED } : undefined}
              >
                <span
                  className="absolute inset-0 translate-y-[101%] bg-[#111111] transition-transform duration-300 ease-out group-hover:translate-y-0"
                  aria-hidden="true"
                />
                <span className="relative z-10 transition-colors duration-300 group-hover:text-white">
                  {label}
                </span>
              </a>
            ))}
          </nav>
          <span className="flex items-center md:hidden">
            <MobileNav
              links={NAV}
              buttonClassName="border-l border-black/15 px-3 py-2 text-[13px] font-extrabold tracking-[0.14em] uppercase"
              panelClassName="border-2 border-[#111111] bg-white text-black shadow-[8px_8px_0_#e30613]"
            />
          </span>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="mx-auto max-w-[1440px] scroll-mt-20 px-5 pt-8 sm:px-8 sm:pt-12 lg:px-16">
        <div className="swiss-hero-meta flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-5 text-xs font-bold tracking-[0.2em] uppercase">
          <span>
            Portfolio <span style={{ color: RED }} aria-hidden="true">■</span>{" "}
            {new Date().getFullYear()}
          </span>
          <span className="hidden text-black/60 lg:inline">{s.tagline}</span>
          <span className="flex items-center gap-2">
            {s.availability}
            <span className="animate-pulse-dot h-2.5 w-2.5" style={{ background: RED }} aria-hidden="true" />
          </span>
        </div>

        <div className="min-[641px]:flex min-[641px]:items-start min-[641px]:justify-between min-[641px]:gap-10">
          <h1 aria-label={s.name} className="min-w-0 leading-[0.86] font-black tracking-[-0.035em] whitespace-nowrap uppercase min-[641px]:flex-1">
          <span className="hero-line">
            <SplitWord text={firstName} className="text-[clamp(2.375rem,8.4vw,10.25rem)]" />
          </span>
          <span className="hero-line d1">
            <span className="text-[clamp(2.375rem,8.4vw,10.25rem)]">
              <SplitWord text={lastName} style={{ color: RED }} />
              <span className="text-[#111111]" aria-hidden="true">.</span>
            </span>
          </span>
        </h1>
<figure className="swiss-photo mx-auto mt-6 w-full max-w-[230px] shrink-0 min-[641px]:mx-0 min-[641px]:mt-0 min-[641px]:w-[230px] lg:w-[300px] xl:w-[340px]">
            <div className="relative mr-3">
              <span className="absolute -right-3 -bottom-3 h-full w-full" style={{ background: RED }} aria-hidden="true" />
              <PortraitImage
                src={s.photoUrl || "/noushad.jpg"}
                alt={`Portrait of ${s.name}`}
                priority
                className="relative aspect-[4/5] w-full object-cover object-top grayscale contrast-110 lg:aspect-[4/4.4]"
              />
            </div>
            <figcaption className="mt-4 flex flex-wrap justify-between gap-2 text-[11px] font-bold tracking-[0.2em] uppercase">
              <span>Fig. 01 — The builder</span>
              <span style={{ color: RED }}>Est. proof</span>
            </figcaption>
          </figure>
        </div>

        <div className="swiss-hero-sub mt-6 grid items-start gap-6 sm:mt-10 min-[641px]:grid-cols-2 min-[641px]:gap-10 lg:grid-cols-12 lg:gap-12">
          <p className="text-[clamp(1.35rem,2.6vw,2.9rem)] leading-[1.12] font-semibold tracking-tight uppercase min-w-0 lg:col-span-5">
            {fields.map((f, i) => (
              <span key={f.name} className="block">
                <span style={i === fields.length - 1 ? { color: RED } : undefined}>
                  {f.name}
                </span>
                {i < fields.length - 1 && (
                  <span className="font-bold" style={{ color: RED }} aria-hidden="true"> /</span>
                )}
              </span>
            ))}
          </p>

          <div className="min-w-0 lg:col-span-7">
            <p className="max-w-[46ch] text-[17px] leading-relaxed text-black/85">
              {s.heroIntro}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#work"
                className="group relative inline-flex min-h-[48px] flex-1 items-center justify-center overflow-hidden border-2 border-[#111111] bg-[#111111] px-3 text-[12px] font-extrabold tracking-[0.1em] whitespace-nowrap text-white uppercase transition-colors duration-300 hover:border-[#e30613] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e30613] sm:flex-none sm:px-6 sm:text-[13px] sm:tracking-[0.14em]"
              >
                <span className="absolute inset-0 -translate-x-[101%] transition-transform duration-300 ease-out group-hover:translate-x-0" style={{ background: RED }} aria-hidden="true" />
                <span className="relative z-10">Selected work ↓</span>
              </a>
              <CvButton
                data={data}
                className="group relative inline-flex min-h-[48px] flex-1 items-center justify-center overflow-hidden border-2 border-[#111111] px-3 text-[12px] font-extrabold tracking-[0.1em] whitespace-nowrap uppercase transition-colors duration-300 hover:border-[#e30613] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e30613] sm:flex-none sm:px-6 sm:text-[13px] sm:tracking-[0.14em]"
              />
            </div>
          </div>

          
        </div>

        {/* Kinetic bars (preview) */}
        <div className="mt-9 grid gap-2 sm:mt-12" aria-hidden="true">
          <span className="swiss-bar block h-3.5 w-full bg-[#111111]" />
          <span className="swiss-bar block h-3.5 w-[64%]" style={{ background: RED }} />
          <span className="swiss-bar flex items-center gap-4">
            <span className="block h-[5px] w-[38%] bg-[#111111]" />
            <span className="text-[11px] font-extrabold tracking-[0.22em] uppercase">
              Est. rigor — no shortcuts
            </span>
          </span>
        </div>
      </section>

      {/* Marquee */}
      <div className="group mt-9 overflow-hidden border-y-2 border-[#111111] bg-[#111111] text-white sm:mt-16" aria-hidden="true">
        <div className="animate-marquee flex w-max group-hover:[animation-play-state:paused]">
          {[0, 1].map((n) => (
            <span key={n} className="flex shrink-0 items-center">
              {marquee.map((t) => (
                <span key={t} className="flex items-center whitespace-nowrap">
                  <b className="py-3 text-[clamp(1.25rem,2.6vw,2.1rem)] font-black tracking-tight uppercase">
                    {t}
                  </b>
                  <i className="mx-6 h-3 w-3 shrink-0 not-italic" style={{ background: RED }} />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Stats */}
      <section aria-label="Proof in numbers" className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-16">
        <StatsRow data={data}
          className="border-b-2 border-[#111111]"
          itemClassName="min-w-0 border-black/15 px-4 py-5 sm:py-7 max-md:odd:border-r max-md:[&:nth-child(-n+2)]:border-b sm:px-6 md:border-l md:first:border-l-0 md:first:pl-0"
          numberClassName="text-[clamp(1.75rem,6vw,5.25rem)] leading-none font-black tracking-[-0.04em]"
          labelClassName="mt-2.5 text-[11px] font-bold tracking-[0.18em] uppercase text-black/70"
          subClassName="mt-0.5 text-[11px] text-black/65"
        />
      </section>

      {/* Work — mosaic boxes, black-fill hover, hover media reveal */}
      <section id="work" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 pt-11 sm:px-8 sm:pt-12 lg:px-16">
        <SecHead
          index="01"
          title={<>{settingText(data, "headingWork", "Selected Work")}</>}
          note={`${String(data.featured.length).padStart(2, "0")} builds. Each one real, tested, and finished.`}
        />
        <div className="mt-8 grid gap-px border-2 border-[#111111] bg-black/20 md:grid-cols-2 lg:grid-cols-12">
          {data.featured.map((p, i) => (
            <Reveal key={p.id} delay={(i % 2) * 80} className={`min-w-0 ${SPANS[i % SPANS.length]}`}>
              <article className="group relative flex h-full flex-col bg-white p-4 transition-colors duration-500 hover:bg-[#111111] hover:text-white focus-within:bg-[#111111] focus-within:text-white sm:p-5">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-outline text-[clamp(1.75rem,3vw,2.5rem)] leading-none font-black tracking-[-0.04em] transition-colors duration-300 group-hover:text-[#ff4d57] group-hover:[--outline:#ffffff] group-focus-within:text-[#ff4d57] group-focus-within:[--outline:#ffffff]" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="shrink-0 px-2.5 py-1.5 text-[11px] font-extrabold tracking-[0.2em] whitespace-nowrap text-white uppercase" style={{ background: RED }}>
                    {p.category}
                  </span>
                </div>
                <HoverMedia
                  project={p}
                  accent={RED}
                  label="Hover — live visual"
                  className="mt-3 h-[150px] w-full border-2 sm:h-auto sm:aspect-[21/10] sm:max-h-[240px] border-[#111111] transition-shadow duration-500 group-hover:shadow-[8px_8px_0_#e30613] group-focus-within:shadow-[8px_8px_0_#e30613]"
                />
                <h3 className="mt-4 text-[clamp(1.375rem,2.4vw,1.875rem)] leading-[1.05] font-black tracking-[-0.025em] break-words uppercase transition-transform duration-500 group-hover:translate-x-1.5">
                  <ProjectTitleLink project={p} />
                </h3>
                <p className="mt-2 max-w-[52ch] text-[15px] leading-snug text-black/75 transition-colors duration-300 group-hover:text-white/80 group-focus-within:text-white/80">
                  {p.description}
                </p>
                <span className="block h-3" aria-hidden="true" />
                <ul className="mt-auto flex flex-wrap gap-x-5 gap-y-2 border-t border-black/15 pt-4 text-[11px] font-bold tracking-[0.14em] uppercase transition-colors duration-300 group-hover:border-white/25 group-focus-within:border-white/25">
                  {splitList(p.techStack).map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0" style={{ background: RED }} aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
                <ProjectLinks project={p} github={s.github} className="mt-3 text-sm font-extrabold tracking-wide uppercase" />
              </article>
            </Reveal>
          ))}
        </div>

        {data.archive.length > 0 && (
          <div className="mt-12">
            <h3 className="text-xs font-black tracking-[0.25em] uppercase">
              <span style={{ color: RED }} aria-hidden="true">■</span> More builds — archive
            </h3>
            <ul className="mt-4 border-t-2 border-[#111111]">
              {data.archive.map((p, i) => (
                <li key={p.id} className="group relative overflow-hidden border-b border-black/15">
                  <span className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100" style={{ background: RED }} aria-hidden="true" />
                  <div className="relative z-10 grid grid-cols-[44px_minmax(0,1fr)] items-center gap-4 px-2 py-4 transition-colors duration-300 group-hover:text-white sm:grid-cols-[70px_minmax(0,1fr)_auto]">
                    <span className="font-black text-[#e30613] transition-colors duration-300 group-hover:text-white">
                      A{i + 1}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[clamp(1.15rem,2.4vw,1.75rem)] font-extrabold tracking-tight break-words uppercase"><ProjectTitleLink project={p} /></h4>
                      <p className="mt-0.5 text-sm text-black/70 transition-colors duration-300 group-hover:text-white/85">{p.description}</p>
                      <ProjectLinks project={p} github={s.github} className="mt-1.5 text-[13px] font-extrabold tracking-wide uppercase" />
                    </div>
                    <span className="hidden text-[11px] font-extrabold tracking-[0.18em] uppercase sm:block">{p.category}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Fields */}
      <section id="fields" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 pt-11 sm:px-8 sm:pt-20 lg:px-16">
        <SecHead index="02" title="Three Fields" note="Depth in each. No surface-level claims." />
        <div className="mt-8 grid gap-px border-2 border-[#111111] bg-black/20 md:grid-cols-3">
          {fields.map((f, i) => (
            <Reveal key={f.name} delay={i * 80} className="min-w-0">
              <div className="group h-full bg-white p-6 sm:p-8">
                <span className="block h-2.5 w-14 bg-[#111111] transition-all duration-500 group-hover:w-full group-hover:bg-[#e30613]" aria-hidden="true" />
                <p className="mt-6 text-xs font-black tracking-[0.2em]" style={{ color: RED }}>
                  FIELD — 0{i + 1}
                </p>
                <h3 className="mt-2.5 text-[clamp(1.5rem,2.6vw,2.25rem)] break-words leading-none font-black tracking-[-0.03em] uppercase">{f.name}</h3>
                <p className="mt-4 leading-relaxed text-black/75">{f.blurb}</p>
                <ul className="mt-6">
                  {f.points.map((pt) => (
                    <li key={pt} className="flex gap-3 border-t border-black/15 py-3 text-sm font-semibold">
                      <span className="font-black" style={{ color: RED }} aria-hidden="true">—</span>
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* About + skills */}
      <section id="about" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 pt-11 sm:px-8 sm:pt-20 lg:px-16">
        <SecHead index="03" title="About" note="The short version, in plain lines." />
        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal className="min-w-0">
            <p className="text-[clamp(1.5rem,2.6vw,2.1rem)] leading-snug font-medium tracking-tight">{s.about}</p>
            <ul className="mt-8">
              {splitLines(s.aboutBullets ?? "").map((b) => (
                <li key={b} className="relative border-b border-black/15 py-3.5 pl-8 leading-relaxed text-black/85">
                  <span className="absolute top-[22px] left-0 h-[5px] w-3.5" style={{ background: RED }} aria-hidden="true" />
                  {b}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100} className="min-w-0">
            <h3 className="flex items-center gap-3 text-[13px] font-black tracking-[0.22em] uppercase">
              <span className="h-[11px] w-[11px] shrink-0" style={{ background: RED }} aria-hidden="true" />
              Skills index
              <span className="h-0.5 flex-1 bg-[#111111]" aria-hidden="true" />
            </h3>
            <div className="mt-2 grid sm:grid-cols-2">
              {data.skillCategories.map((cat, i) => (
                <div key={cat.id} className="min-w-0 border-b border-black/15 py-6 sm:pr-6">
                  <h4 className="text-xs font-black tracking-[0.2em] uppercase" style={{ color: RED }}>
                    {String(i + 1).padStart(2, "0")} — {cat.name}
                  </h4>
                  <ul className="mt-3">
                    {splitList(cat.skills).map((sk) => (
                      <li key={sk} className="py-1 text-[clamp(1rem,1.7vw,1.25rem)] font-bold tracking-tight break-words uppercase">
                        {sk}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Record */}
      <section id="record" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 pt-11 pb-12 sm:px-8 sm:pt-20 sm:pb-16 lg:px-16">
        <SecHead index="04" title="Record" note="Experience / Education / Credentials" />
        <div className="mt-8 grid gap-10 lg:grid-cols-3">
          <div className="min-w-0 space-y-5">
            <h3 className="flex items-center gap-3 text-[13px] font-black tracking-[0.22em] uppercase">
              <span className="h-[11px] w-[11px] shrink-0" style={{ background: RED }} aria-hidden="true" />
              Experience
              <span className="h-0.5 flex-1 bg-[#111111]" aria-hidden="true" />
            </h3>
            {data.experience.map((e) => (
              <Reveal key={e.id}>
                <article className="border-2 border-[#111111] bg-white p-6 transition-shadow duration-300 hover:shadow-[8px_8px_0_#111111] sm:p-7">
                  <p className="text-[11px] font-black tracking-[0.2em] uppercase" style={{ color: RED }}>{e.period}</p>
                  <h4 className="mt-2 text-[clamp(1.3rem,2.4vw,1.8rem)] leading-tight font-black tracking-tight uppercase">{e.role}</h4>
                  <p className="mt-1 font-bold text-black/55">{e.org}</p>
                  <ul className="mt-4">
                    {splitLines(e.bullets).map((b) => (
                      <li key={b} className="relative border-t border-black/15 py-2.5 pl-6 text-[15px] leading-relaxed text-black/85">
                        <span className="absolute top-[18px] left-0 h-1 w-3 bg-[#111111]" aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="min-w-0 space-y-5">
            <h3 className="flex items-center gap-3 text-[13px] font-black tracking-[0.22em] uppercase">
              <span className="h-[11px] w-[11px] shrink-0" style={{ background: RED }} aria-hidden="true" />
              Education
              <span className="h-0.5 flex-1 bg-[#111111]" aria-hidden="true" />
            </h3>
            {data.education.map((e) => (
              <Reveal key={e.id}>
                <article className="border-2 border-[#111111] bg-[#111111] p-6 text-white transition-shadow duration-300 hover:shadow-[8px_8px_0_#e30613] sm:p-7">
                  <p className="text-[11px] font-black tracking-[0.2em] uppercase" style={{ color: RED }}>{e.period}</p>
                  <h4 className="mt-2 text-[clamp(1.3rem,2.4vw,1.8rem)] leading-tight font-black tracking-tight uppercase">{e.degree}</h4>
                  <p className="mt-1 font-bold text-white/60">{e.school}</p>
                  <ul className="mt-4">
                    {splitLines(e.bullets).map((b) => (
                      <li key={b} className="relative border-t border-white/20 py-2.5 pl-6 text-[15px] leading-relaxed text-white/90">
                        <span className="absolute top-[18px] left-0 h-1 w-3" style={{ background: RED }} aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="min-w-0 space-y-5">
            <h3 className="flex items-center gap-3 text-[13px] font-black tracking-[0.22em] uppercase">
              <span className="h-[11px] w-[11px] shrink-0" style={{ background: RED }} aria-hidden="true" />
              Certifications
              <span className="h-0.5 flex-1 bg-[#111111]" aria-hidden="true" />
            </h3>
            {data.certifications.map((c, i) => (
              <Reveal key={c.id}>
                <article className="border-l-4 bg-white py-1 pl-5" style={{ borderColor: RED }}>
                  <p className="text-xs font-black" style={{ color: RED }}>{String(i + 1).padStart(2, "0")}</p>
                  <h4 className="mt-1 text-lg leading-tight font-black break-words uppercase">{c.name}</h4>
                  <p className="mt-0.5 text-sm font-semibold text-black/55">
                    {[c.issuer, c.period].filter(Boolean).join(" · ")}
                  </p>
                  {c.description && <p className="mt-1.5 leading-relaxed text-black/80">{c.description}</p>}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <DesignPreviewStrip data={data} />

      {/* Contact */}
      <section id="contact" className="scroll-mt-16 bg-[#111111] text-white">
        <div className="mx-auto max-w-[1440px] px-5 pt-11 sm:px-8 sm:pt-16 lg:px-16">
          <SecHead
            dark
            index="05"
            title={<>Let&apos;s Build<span style={{ color: RED }}>.</span></>}
            note="One message. Straight to my inbox."
          />
          <div className="grid gap-10 py-10 sm:py-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
            <div className="min-w-0">
              <p className="max-w-[42ch] leading-relaxed text-white/80">{s.heroIntro}</p>
              <div className="mt-9">
                <a
                  href={`mailto:${s.email}`}
                  className="flex min-h-[56px] flex-wrap items-center justify-between gap-2 border-t border-white/20 py-4 font-extrabold break-all transition-all duration-300 hover:pl-3 hover:text-[#e30613] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e30613]"
                >
                  {s.email}
                  <small className="text-[10px] tracking-[0.22em] text-white/50 uppercase">Email ↗</small>
                </a>
                <SocialLinks data={data} className="border-t border-b border-white/20 py-5 font-extrabold tracking-wide uppercase" />
              </div>
              <CvButton
                data={data}
                className="mt-8 inline-flex min-h-[52px] items-center border-2 border-white px-7 text-[13px] font-extrabold tracking-[0.14em] uppercase transition hover:border-[#e30613] hover:bg-[#e30613] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e30613]"
              />
            </div>
            <div className="min-w-0">
              <ContactForm
                inputClass="w-full rounded-none border-0 border-b-2 border-white/35 bg-transparent px-1 py-3 text-[17px] font-semibold text-white placeholder:text-white/35 outline-none transition-colors focus:border-[#e30613]"
                buttonClass="inline-flex min-h-[52px] w-full items-center justify-center border-2 border-[#e30613] bg-[#e30613] px-8 text-[13px] font-extrabold tracking-[0.14em] text-white uppercase transition hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:opacity-50 sm:w-auto"
                labelClass="mb-1.5 block text-[11px] font-black tracking-[0.22em] uppercase text-white/55"
              />
            </div>
          </div>
        </div>
        <footer className="border-t border-white/20">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 pt-6 pb-6 text-xs font-bold tracking-[0.16em] uppercase sm:px-8 lg:px-16">
            <span>
              <span className="mr-2.5 inline-block h-3 w-3 align-[-1px]" style={{ background: RED }} aria-hidden="true" />
              © {new Date().getFullYear()} {s.name} — Grid. Type. Proof.
            </span>
            <a href="#top" className="py-2 transition-colors hover:text-[#e30613] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e30613]">
              Back to top ↑
            </a>
          </div>
        </footer>
      </section>
    </main>
  );
}
