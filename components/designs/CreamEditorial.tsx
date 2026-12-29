"use client";

import { useEffect, useState } from "react";
import type { SiteData } from "@/lib/types";
import { getFields, nameParts, numberWord, type FieldInfo, roleWords, settingText } from "@/lib/site-dynamic";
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

/* Preview palette (portfolio-design-preview): cream paper, near-black ink,
   burnt-orange accent, one colour per field. */
const INK = "#12140f";
const PAPER = "#e9ebe1";
const ACCENT = "#c2410c";
const FIELD_COLORS = ["#5b3df0", "#c2410c", "#076b58"];


const NAV: [string, string][] = [
  ["Work", "#work"],
  ["Fields", "#fields"],
  ["About", "#about"],
  ["Contact", "#contact"],
];

function categoryColor(category: string, fields: FieldInfo[]): string {
  const i = fields.findIndex((f) => f.name === category);
  return FIELD_COLORS[i] ?? ACCENT;
}

export default function CreamEditorial({ data }: { data: SiteData; entryKey?: number }) {
  const s = data.settings;
  const fields = getFields(data);
  const words = roleWords(data);
  const [word, setWord] = useState(0);
  const wordsLength = words.length;
  useEffect(() => {
    const t = setInterval(() => setWord((w) => (w + 1) % wordsLength), 2600);
    return () => clearInterval(t);
  }, [wordsLength]);

  const nm = nameParts(data);
  const firstName = nm.first;
  const lastName = nm.rest;

  return (
    <main className="overflow-x-clip" style={{ background: PAPER, color: INK }}>
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-black/10 backdrop-blur-md" style={{ background: `${PAPER}e6` }}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <a href="#top" className="font-mono text-xs font-bold tracking-[0.25em] whitespace-nowrap uppercase">
            {s.name}
            <span style={{ color: ACCENT }}>®</span>
          </a>
          <nav className="hidden gap-8 font-mono text-xs tracking-[0.2em] uppercase md:flex" aria-label="Primary">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="transition hover:opacity-50">
                {label}
              </a>
            ))}
          </nav>
          <span className="flex items-center gap-3">
            {s.availability && (
              <span className="hidden items-center gap-2 font-mono text-xs tracking-widest whitespace-nowrap uppercase lg:flex">
                <span className="animate-pulse-dot h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                {s.availability}
              </span>
            )}
            <MobileNav
              links={NAV}
              buttonClassName="rounded-full border border-black/40 px-3 py-1.5 font-mono text-xs font-bold uppercase md:hidden"
              panelClassName="rounded-2xl bg-[#eef0e4] text-[#12140f] shadow-xl ring-1 ring-black/15"
            />
          </span>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="relative mx-auto max-w-7xl px-5 pt-8 pb-10 sm:px-8 sm:pt-12 sm:pb-12">
        <div className="fade-up flex flex-wrap items-center gap-x-8 gap-y-2 font-mono text-xs tracking-[0.25em] uppercase opacity-70">
          <span>
            <span style={{ color: ACCENT }}>●</span> {s.tagline}
          </span>
          {s.availability && <span className="lg:hidden">{s.availability}</span>}
        </div>

        <div className="mt-6 flex flex-col gap-8 min-[641px]:grid min-[641px]:grid-cols-[minmax(0,1fr)_230px] min-[641px]:items-center min-[641px]:gap-8 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,auto)_350px] lg:justify-center lg:gap-12">
          <div className="min-w-0 max-[641px]:contents">
            <h1 className="leading-[0.86] font-black max-[641px]:order-1 tracking-[-0.045em] uppercase">
              <span className="hero-line">
                <span className="text-[clamp(2.375rem,7.8vw,9rem)]">{firstName}</span>
              </span>
              {lastName && (
                <span className="hero-line d1">
                  <span className="text-[clamp(2.375rem,7.8vw,9rem)]">
                    {lastName}
                    <span className="align-super text-[0.22em] tracking-normal" style={{ color: ACCENT }}>
                      ®
                    </span>
                  </span>
                </span>
              )}
            </h1>

            <p className="fade-up d1 font-serif mt-5 max-[641px]:order-3 text-[clamp(1.7rem,5vw,3.2rem)] leading-tight italic">
              who{" "}
              <span
                key={word}
                className="word-swap inline-block font-semibold"
                style={{ color: fields[word % fields.length]?.color ?? FIELD_COLORS[word % FIELD_COLORS.length] }}
                aria-live="polite"
              >
                {words[word % words.length]}
              </span>
            </p>

            <p className="fade-up d2 mt-6 max-w-xl max-[641px]:order-4 text-lg leading-relaxed opacity-80">{s.heroIntro}</p>

            <div className="fade-up d3 mt-8 flex flex-wrap gap-3 sm:gap-4 max-[641px]:order-5">
              <a
                href="#work"
                className="shine rounded-full px-7 py-3 font-semibold transition hover:-translate-y-0.5 hover:opacity-90"
                style={{ background: INK, color: PAPER }}
              >
                See selected work ↓
              </a>
              <CvButton
                data={data}
                className="rounded-full border border-black/40 px-7 py-3 font-semibold transition hover:-translate-y-0.5 hover:bg-[#12140f] hover:text-[#e9ebe1]"
              />
              <a href="#contact" className="rounded-full px-2 py-3 font-semibold underline underline-offset-8 transition hover:opacity-60">
                Let&apos;s talk
              </a>
            </div>

            <SocialLinks data={data} className="fade-up d3 mt-8 max-[641px]:order-6 font-mono text-xs font-bold tracking-[0.2em] uppercase" />
          </div>

          {/* Arch portrait: gradient frame, gentle float, tilt on hover,
              floating field chips — exactly the preview treatment. */}
          <div className="fade-up d2 relative mx-auto max-[641px]:order-2 w-full max-w-[215px] sm:max-w-[240px] min-[641px]:max-w-none">
            <div className="animate-float">
              <div className="tilt-hover rotate-[2.5deg]">
                <div
                  className="gradient-pan rounded-t-[999px] rounded-b-[22px] p-[6px] shadow-[14px_16px_0_rgba(91,61,240,0.35)]"
                  style={{
                    backgroundImage: `linear-gradient(160deg, ${FIELD_COLORS[0]}, ${FIELD_COLORS[1]} 48%, ${FIELD_COLORS[2]})`,
                  }}
                >
                  <PortraitImage
                    src={s.photoUrl || "/noushad.jpg"}
                    alt={s.name}
                    priority
                    className="aspect-[4/5] w-full rounded-t-[999px] rounded-b-[17px] object-cover object-[50%_18%]"
                  />
                </div>
              </div>
            </div>
            {fields.map((f, i) => (
              <span
                key={f.name}
                className={`absolute z-10 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-widest whitespace-nowrap text-white uppercase shadow-lg ${
                  i === 0
                    ? "top-[16%] -left-2 -rotate-6 sm:-left-8"
                    : i === 1
                      ? "top-[46%] -right-2 rotate-3 sm:-right-7"
                      : "bottom-[20%] -left-2 rotate-2 sm:-left-6"
                }`}
                style={{ background: FIELD_COLORS[i] }}
              >
                {f.name}
              </span>
            ))}
            <span
              className="font-serif absolute -bottom-4 right-3 z-10 -rotate-3 rounded-full border-2 border-dashed px-4 py-1 text-lg italic shadow-sm"
              style={{ background: PAPER, borderColor: ACCENT, color: ACCENT }}
            >
              ye main hun ↑
            </span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section aria-label="Proof in numbers" className="mx-auto max-w-7xl px-5 pb-10 sm:px-8 sm:pb-12">
        <StatsRow data={data}
          className="border-y border-black/20"
          itemClassName="relative p-4 sm:p-5 odd:border-r odd:border-black/15 max-md:[&:nth-child(-n+2)]:border-b max-md:[&:nth-child(-n+2)]:border-black/15 md:border-r md:border-black/15 md:last:border-r-0 before:absolute before:inset-x-0 before:top-0 before:h-[3px] [&:nth-child(1)]:before:bg-[#5b3df0] [&:nth-child(2)]:before:bg-[#c2410c] [&:nth-child(3)]:before:bg-[#076b58] [&:nth-child(4)]:before:bg-[#12140f]"
          numberClassName="text-[28px] font-black tracking-tight sm:text-5xl"
        />
      </section>

      {/* Marquee */}
      <div className="overflow-hidden py-4" aria-hidden="true">
        <div className="-rotate-[1.4deg] scale-[1.03] overflow-hidden py-3" style={{ background: INK, color: "#eef0e4" }}>
          <div className="animate-marquee flex w-max gap-10 text-base font-extrabold tracking-tight whitespace-nowrap uppercase hover:[animation-play-state:paused]">
            {[0, 1].map((n) => (
              <span key={n} className="flex gap-10">
                {Array.from(new Set(data.skillCategories.flatMap((c) => splitList(c.skills)))).slice(0, 10).map(
                  (t, i) => (
                    <span key={t}>
                      {t} <span style={{ color: FIELD_COLORS[i % FIELD_COLORS.length] }}>✦</span>
                    </span>
                  )
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Selected work */}
      <section id="work" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-11 sm:px-8 sm:py-16">
        <Reveal>
          <p className="font-mono text-xs tracking-[0.3em] uppercase opacity-60">01 — {settingText(data, "headingWork", "Selected Work")}</p>
          <h2 className="mt-3 text-[32px] font-black tracking-tight uppercase sm:text-7xl">
            The <span className="font-serif font-normal italic normal-case" style={{ color: ACCENT }}>work</span>
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed opacity-75">
            Six builds that carry the proof. Hover, tap or focus a project to preview its picture and animation.
          </p>
        </Reveal>

        <div className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-2">
          {data.featured.map((p, i) => (
            <Reveal key={p.id} delay={(i % 2) * 90} className="h-full">
              <article className="group card-lift relative flex h-full flex-col rounded-3xl">
                <div className="relative">
                  <HoverMedia
                    project={p}
                    accent={categoryColor(p.category, fields)}
                    label="Hover — live visual"
                    className="h-[160px] w-full rounded-2xl ring-1 ring-black/10 sm:h-auto sm:aspect-[21/10] sm:max-h-[260px]"
                  />
                  <span className="absolute top-3 left-3 z-10 rounded-full bg-[#e9ebe1]/90 px-2.5 py-0.5 font-mono text-[11px] font-bold backdrop-blur">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-[22px] leading-tight font-bold tracking-tight transition-transform duration-500 group-hover:translate-x-1 group-focus-within:translate-x-1 sm:text-[28px]">
                    <ProjectTitleLink project={p} />
                  </h3>
                  <span className="font-mono text-xs font-bold whitespace-nowrap uppercase" style={{ color: categoryColor(p.category, fields) }}>
                    {p.category}
                  </span>
                </div>
                <p className="mt-2 leading-relaxed opacity-75">{p.description}</p>
                <div className="mt-auto pt-3">
                  <p className="font-mono text-xs leading-relaxed tracking-wider uppercase opacity-75">
                    {splitList(p.techStack).join(" · ")}
                  </p>
                  <div className="min-h-7 pt-2">
                    <ProjectLinks project={p} github={s.github} className="font-medium" />
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {data.archive.length > 0 && (
          <Reveal className="mt-12">
            <h3 className="font-mono text-xs tracking-[0.3em] uppercase opacity-60">{settingText(data, "headingArchive", "More builds")}</h3>
            <ul className="mt-4 divide-y divide-black/10 border-y border-black/10">
              {data.archive.map((p) => (
                <li key={p.id} className="relative grid gap-1 py-4 transition hover:bg-black/[0.03] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:px-2">
                  <div className="min-w-0">
                    <span className="text-lg font-semibold"><ProjectTitleLink project={p} /></span>
                    <span className="opacity-80"> — {p.description}</span>
                    <ProjectLinks project={p} github={s.github} className="mt-1 text-sm font-medium" />
                  </div>
                  <span className="font-mono text-xs font-bold uppercase" style={{ color: categoryColor(p.category, fields) }}>
                    {p.category}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </section>

      {/* Fields */}
      <section id="fields" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-11 sm:px-8 sm:py-14">
        <Reveal>
          <p className="font-mono text-xs tracking-[0.3em] uppercase opacity-60">02 — {numberWord(fields.length)} fields</p>
          <h2 className="mt-3 text-[30px] font-black tracking-tight uppercase sm:text-6xl">
            What I do <span className="font-serif font-normal italic normal-case" style={{ color: ACCENT }}>best</span>
          </h2>
        </Reveal>
        <div className="mt-10">
          {fields.map((f, i) => (
            <Reveal key={f.name}>
              <div className="group grid gap-4 border-t border-black/15 py-6 last:border-b sm:py-7 md:grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)] md:items-start">
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full font-mono text-xs font-bold text-white"
                  style={{ background: FIELD_COLORS[i] }}
                >
                  0{i + 1}
                </span>
                <h3
                  className="text-[30px] font-black tracking-tight uppercase transition-transform duration-500 group-hover:translate-x-2 sm:text-5xl"
                  style={{ color: FIELD_COLORS[i] }}
                >
                  {f.name}
                </h3>
                <div>
                  <p className="leading-relaxed opacity-80">{f.blurb}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {f.points.map((pt) => (
                      <li key={pt} className="rounded-full border border-black/20 px-3 py-1 text-xs font-medium transition hover:-translate-y-0.5">
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* About + toolbox */}
      <section id="about" className="mx-auto grid max-w-7xl scroll-mt-24 gap-10 px-5 py-11 sm:px-8 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <Reveal>
          <p className="font-mono text-xs tracking-[0.3em] uppercase opacity-60">03 — {settingText(data, "headingAbout", "About me")}</p>
          <p className="font-serif mt-5 text-2xl leading-snug italic sm:text-3xl">{s.about}</p>
          <ul className="mt-7 space-y-3">
            {splitLines(s.aboutBullets ?? "").map((b, i) => (
              <li key={b} className="flex gap-3 leading-relaxed opacity-85">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full" style={{ background: FIELD_COLORS[i % FIELD_COLORS.length] }} />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={100}>
          <p className="font-mono text-xs tracking-[0.3em] uppercase opacity-60">The toolbox</p>
          <div className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {data.skillCategories.map((cat, ci) => (
              <div key={cat.id} className="border-t border-black/10 pt-4 first:border-t-0 first:pt-0">
                <h3 className="flex items-center gap-2 font-mono text-xs font-bold tracking-[0.25em] uppercase">
                  <span className="h-2 w-2 rounded-full" style={{ background: FIELD_COLORS[ci % FIELD_COLORS.length] }} />
                  {cat.name}
                </h3>
                <p className="mt-2 text-lg leading-relaxed font-semibold tracking-tight">
                  {splitList(cat.skills).join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Experience / education / certifications */}
      <section className="mx-auto max-w-7xl px-5 pb-11 sm:px-8 sm:pb-16">
        <Reveal>
          <p className="font-mono text-xs tracking-[0.3em] uppercase opacity-60">04 — {settingText(data, "headingExperience", "Experience & credentials")}</p>
        </Reveal>
        <div className="mt-8 grid gap-10 lg:grid-cols-3">
          <div className="space-y-8">
            {data.experience.map((e) => (
              <Reveal key={e.id}>
                <span className="inline-block rounded-full border border-black/20 px-3 py-0.5 font-mono text-[11px] font-bold tracking-widest uppercase">
                  {e.period}
                </span>
                <h3 className="mt-3 text-xl font-bold">{e.role}</h3>
                <p className="opacity-70">{e.org}</p>
                <ul className="mt-3 space-y-2">
                  {splitLines(e.bullets).map((b) => (
                    <li key={b} className="flex gap-2.5 text-sm leading-relaxed opacity-80">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          <div className="space-y-8">
            {data.education.map((e) => (
              <Reveal key={e.id}>
                <span className="inline-block rounded-full border border-black/20 px-3 py-0.5 font-mono text-[11px] font-bold tracking-widest uppercase">
                  {e.period}
                </span>
                <h3 className="mt-3 text-xl font-bold">{e.degree}</h3>
                <p className="opacity-70">{e.school}</p>
                <ul className="mt-3 space-y-2">
                  {splitLines(e.bullets).map((b) => (
                    <li key={b} className="flex gap-2.5 text-sm leading-relaxed opacity-80">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          <div className="space-y-6">
            {data.certifications.map((c, i) => (
              <Reveal key={c.id}>
                <div className="rounded-2xl bg-white/40 p-5 ring-1 ring-black/10 transition hover:-translate-y-0.5">
                  <span className="mb-3 block h-1 w-10 rounded-full" style={{ background: FIELD_COLORS[i % FIELD_COLORS.length] }} />
                  <h3 className="font-bold">{c.name}</h3>
                  <p className="mt-0.5 text-sm opacity-65">{[c.issuer, c.period].filter(Boolean).join(" · ")}</p>
                  {c.description && <p className="mt-1.5 text-sm leading-relaxed opacity-80">{c.description}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <DesignPreviewStrip data={data} />

      {/* Contact */}
      <section id="contact" className="scroll-mt-16" style={{ background: INK, color: "#eef0e4" }}>
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-11 sm:px-8 sm:py-16 lg:grid-cols-2">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.3em] uppercase opacity-60">05 — {settingText(data, "headingContact", "Contact")}</p>
            <h2 className="mt-4 text-[40px] font-black tracking-tighter uppercase sm:text-8xl">
              Let&apos;s
              <span className="font-serif block font-normal italic normal-case" style={{ color: "#ff6a2b" }}>
                talk.
              </span>
            </h2>
            {s.email && (
              <a href={`mailto:${s.email}`} className="mt-6 inline-block max-w-full text-lg break-all underline underline-offset-8 transition hover:opacity-70">
                {s.email}
              </a>
            )}
            <SocialLinks data={data} className="mt-8 font-mono text-sm tracking-widest uppercase" />
            <div>
              <CvButton
                data={data}
                className="mt-7 inline-block rounded-full bg-[#eef0e4] px-7 py-3 font-semibold text-[#12140f] transition hover:-translate-y-0.5 hover:opacity-90"
              />
            </div>
          </Reveal>
          <Reveal delay={100}>
            <ContactForm
              inputClass="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-[#eef0e4] placeholder:text-white/35 outline-none focus:border-white/60"
              buttonClass="rounded-full bg-[#eef0e4] px-8 py-3 font-semibold text-[#12140f] transition hover:opacity-85 disabled:opacity-50"
              labelClass="mb-1.5 block font-mono text-xs tracking-[0.2em] uppercase opacity-70"
            />
          </Reveal>
        </div>
        <footer className="border-t border-white/10 px-5 py-6 text-center font-mono text-xs tracking-[0.25em] uppercase opacity-60">
          © {new Date().getFullYear()} {s.name} — {s.tagline}
        </footer>
      </section>
    </main>
  );
}
