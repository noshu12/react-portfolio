"use client";

import { useState } from "react";
import type { SiteData } from "@/lib/types";
import { displayName, getFields, numberWord, settingText } from "@/lib/site-dynamic";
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
  RotatingWord,
  SocialLinks,
  StatsRow,
} from "./shared";

const NAV: [string, string][] = [
  ["Work", "#work"],
  ["Fields", "#fields"],
  ["About", "#about"],
  ["Record", "#record"],
  ["Contact", "#contact"],
];
const BTN =
  "inline-flex min-h-[52px] items-center justify-center border-[3px] border-[#0a0a0a] px-6 py-3 font-mono text-sm font-bold tracking-[0.1em] uppercase shadow-[5px_5px_0_#0a0a0a] transition-all duration-150 hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[2px_2px_0_#0a0a0a] active:translate-x-[5px] active:translate-y-[5px] active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#0a0a0a]";

function SecHead({
  index,
  title,
  note,
  dark = false,
}: {
  index: string;
  title: React.ReactNode;
  note?: string;
  dark?: boolean;
}) {
  return (
    <Reveal>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <span
          className={`mb-3 border-[3px] px-3 py-1.5 font-mono text-sm font-bold tracking-widest ${
            dark
              ? "border-white bg-[#0a0a0a] text-white shadow-[4px_4px_0_#fff]"
              : "border-[#0a0a0a] bg-white shadow-[4px_4px_0_#0a0a0a]"
          }`}
        >
          [{index}]
        </span>
        <h2 className="text-[clamp(2rem,7.5vw,6.5rem)] leading-[0.95] font-black tracking-tight break-words uppercase">
          {title}
        </h2>
        {note && (
          <p className="mb-2 max-w-[42ch] font-semibold lg:ml-auto">{note}</p>
        )}
      </div>
    </Reveal>
  );
}

export default function Brutalist({ data }: { data: SiteData; entryKey?: number }) {
  const s = data.settings;
  const fields = getFields(data);
  const [copied, setCopied] = useState(false);
  const [firstName, ...restName] = displayName(data).split(" ");
  const lastName = restName.join(" ");
  const initials = (s.name || "NA")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const marquee = Array.from(
    new Set(data.skillCategories.flatMap((c) => splitList(c.skills)))
  ).slice(0, 10);
  const creds: { title: string; sub: string; href?: string }[] = [
    ...(data.education[0]
      ? [{ title: data.education[0].degree, sub: data.education[0].school }]
      : []),
    ...(data.experience[0]
      ? [{ title: data.experience[0].role, sub: data.experience[0].org }]
      : []),
    { title: `${s.availability} →`, sub: "Let's talk", href: "#contact" },
  ];

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(s.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="overflow-x-clip bg-[#f4f4f0] font-sans text-[#0a0a0a]">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b-[3px] border-[#0a0a0a] bg-[#f4f4f0]">
        <div className="mx-auto flex min-h-16 max-w-[1440px] items-stretch justify-between px-5 sm:px-8 lg:px-14">
          <a
            href="#top"
            className="flex min-w-0 items-center gap-3 py-2 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#0a0a0a]"
            aria-label={`${s.name} — back to top`}
          >
            <span className="shrink-0 bg-[#0a0a0a] px-2.5 py-2 text-xl leading-none font-black tracking-wide text-white uppercase">
              {initials}
              <span aria-hidden="true">■</span>
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-black tracking-wide uppercase">{s.name}</span>
              <span className="block font-mono text-[10px] tracking-[0.18em] text-black/55 uppercase">
                Portfolio ©{new Date().getFullYear()}
              </span>
            </span>
          </a>
          <nav className="hidden items-stretch lg:flex" aria-label="Primary">
            {NAV.map(([label, href]) => (
              <a
                key={href}
                href={href}
                className={`flex items-center border-l-2 border-[#0a0a0a] px-4 font-mono text-[13px] font-bold tracking-[0.12em] uppercase transition-colors hover:bg-[#0a0a0a] hover:text-white focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-[#0a0a0a] xl:px-5 ${
                  label === "Contact" ? "bg-[#0a0a0a] text-white hover:bg-white hover:text-black" : ""
                }`}
              >
                {label === "Contact" ? "Let's Talk ↗" : label}
              </a>
            ))}
          </nav>
          <span className="flex items-center lg:hidden">
            <MobileNav
              links={NAV}
              buttonClassName="border-l-2 border-[#0a0a0a] px-3 py-2 font-mono text-[13px] font-bold tracking-[0.12em] uppercase"
              panelClassName="border-[3px] border-[#0a0a0a] bg-[#f4f4f0] text-black shadow-[8px_8px_0_#0a0a0a]"
            />
          </span>
        </div>
      </header>

      {/* Hero — graph paper, mega type, framed portrait with stickers */}
      <section
        id="top"
        className="scroll-mt-20 border-b-[3px] border-[#0a0a0a]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(10,10,10,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,10,10,0.07) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
          <div className="fade-up flex flex-wrap items-center gap-x-6 gap-y-1 border-b-2 border-[#0a0a0a] py-3 font-mono text-xs font-bold tracking-[0.16em] uppercase">
            <span className="flex items-center gap-2">
              <span className="animate-pulse-dot h-2.5 w-2.5 rounded-full bg-[#0a0a0a]" aria-hidden="true" />
              {s.availability}
            </span>
            <span className="hidden md:inline">{fields.map((f) => f.name).join(" × ")}</span>
            <span className="ml-auto hidden text-right sm:inline">{s.tagline}</span>
          </div>

          <div className="flex flex-col gap-6 py-8 sm:py-12 min-[641px]:grid min-[641px]:grid-cols-[1.55fr_0.85fr] min-[641px]:items-start min-[641px]:gap-8 lg:gap-16">
            <div className="min-w-0 max-[641px]:contents">
              <h1 className="leading-[0.92] font-black tracking-tight uppercase max-[641px]:order-1">
                <span className="slam-in block text-[clamp(2.5rem,8.2vw,10.5rem)]">{firstName}</span>
                <span className="slam-in d1 block text-[clamp(2.5rem,8.2vw,10.5rem)]">
                  <span className="text-[#0a0a0a]">{lastName}</span>
                  <sup className="ml-1 align-super text-[0.22em] font-black" aria-hidden="true">®</sup>
                </span>
              </h1>
              <p className="fade-up d1 mt-6 max-[641px]:order-3 text-[clamp(1.4rem,3.6vw,2.9rem)] leading-tight font-black uppercase">
                <span className="inline-block min-w-[15.5ch] bg-[#0a0a0a] px-3 py-1 text-white">
                  <RotatingWord words={["builds on-chain.", "ships products.", "models data."]} />
                </span>
              </p>
              <p className="fade-up d2 mt-7 max-w-[58ch] max-[641px]:order-4 text-[clamp(1.05rem,1.6vw,1.25rem)] leading-relaxed font-semibold">
                {s.heroIntro}
              </p>
              <div className="fade-up d3 mt-9 flex flex-wrap gap-4 max-[641px]:order-5">
                <a href="#work" className={`${BTN} bg-[#0a0a0a] text-white hover:bg-white hover:text-black`}>
                  See the work ↓
                </a>
                <CvButton data={data} className={`${BTN} bg-white hover:bg-[#0a0a0a] hover:text-white`} />
                <a href="#contact" className={`${BTN} bg-white hover:bg-[#0a0a0a] hover:text-white`}>
                  Let&apos;s Talk ↗
                </a>
              </div>
              <SocialLinks data={data} className="fade-up d3 mt-8 max-[641px]:order-6 font-mono text-[13px] font-bold tracking-[0.14em] uppercase" />
            </div>

            <figure className="pop-in relative mx-auto max-[641px]:order-2 w-full max-w-[225px] min-w-0 pr-3 min-[641px]:mx-0 min-[641px]:max-w-none lg:pr-0">
              <span className="absolute top-4 left-4 z-10 -rotate-3 border-[3px] border-[#0a0a0a] bg-white px-3 py-2 font-mono text-xs font-bold tracking-[0.1em] uppercase shadow-[5px_5px_0_#0a0a0a]">
                No templates. No filler.
              </span>
              <span className="absolute right-6 bottom-20 z-10 rotate-2 border-[3px] border-[#0a0a0a] bg-[#0a0a0a] px-3 py-2 font-mono text-xs font-bold tracking-[0.1em] text-white uppercase shadow-[5px_5px_0_rgba(10,10,10,0.35)] sm:right-8">
                {settingText(data, "footerText", "Systems, not screens")}
              </span>
              <div className="border-4 border-[#0a0a0a] bg-white shadow-[12px_12px_0_#0a0a0a]">
                <PortraitImage
                  src={s.photoUrl || "/noushad.jpg"}
                  alt={`Portrait of ${s.name}`}
                  priority
                  className="aspect-[4/4.4] w-full object-cover object-top grayscale contrast-125 lg:aspect-[4/4.6]"
                />
                <figcaption className="flex flex-wrap justify-between gap-2 border-t-4 border-[#0a0a0a] bg-white px-4 py-3 font-mono text-[11px] font-bold tracking-[0.14em] uppercase">
                  <span>{s.name}</span>
                  <span>{s.availability} ■</span>
                </figcaption>
              </div>
            </figure>
          </div>
        </div>

        {/* Credential row (preview) */}
        <div className="border-t-[3px] border-[#0a0a0a] bg-[#f4f4f0]">
          <div className="mx-auto grid max-w-[1440px] sm:grid-cols-3">
            {creds.map((c, i) => {
              const inner = (
                <>
                  <span className="font-mono text-xs font-bold tracking-[0.16em]">
                    [{String(i + 1).padStart(2, "0")}]
                  </span>
                  <span className="mt-1.5 block text-[clamp(1.15rem,2.2vw,1.7rem)] leading-tight font-black break-words uppercase">
                    {c.title}
                  </span>
                  <span className="mt-1 block font-mono text-xs tracking-[0.14em] uppercase opacity-70">
                    {c.sub}
                  </span>
                </>
              );
              const cls = `min-w-0 px-5 py-5 sm:px-8 lg:px-14 ${
                i > 0 ? "border-[#0a0a0a] max-sm:border-t-2 sm:border-l-2" : ""
              }`;
              return c.href ? (
                <a key={c.title} href={c.href} className={`${cls} transition-colors hover:bg-[#0a0a0a] hover:text-white focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-[#0a0a0a]`}>
                  {inner}
                </a>
              ) : (
                <div key={c.title} className={cls}>{inner}</div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section aria-label="Proof in numbers" className="bg-[#0a0a0a] text-white">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
          <StatsRow data={data}
            itemClassName="min-w-0 border-white px-4 py-5 sm:py-8 max-md:odd:border-r max-md:[&:nth-child(-n+2)]:border-b-2 sm:px-6 md:border-l-2 md:first:border-l-0"
            numberClassName="slam-in text-[clamp(1.75rem,7vw,6rem)] leading-none font-black tracking-tight"
            labelClassName="mt-2.5 font-mono text-xs font-bold tracking-[0.16em] uppercase text-white/85"
            subClassName="mt-0.5 font-mono text-[11px] text-white/75"
          />
        </div>
      </section>

      {/* Marquee */}
      <div className="group overflow-hidden border-b-[3px] border-[#0a0a0a] bg-white" aria-hidden="true">
        <div className="animate-marquee flex w-max group-hover:[animation-play-state:paused]">
          {[0, 1].map((n) => (
            <span key={n} className="flex shrink-0 items-center">
              {(marquee.length ? marquee : fields.map((f) => f.name)).map((t) => (
                <span key={t} className="flex items-center whitespace-nowrap">
                  <b className="py-3.5 text-2xl font-black tracking-wide uppercase">{t}</b>
                  <i className="px-5 not-italic" aria-hidden="true">■</i>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Work — hard-shadow boxes, hover media reveal */}
      <section id="work" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-11 sm:px-8 sm:py-20 lg:px-14">
        <SecHead
          index="01"
          title={<>{settingText(data, "headingWork", "Selected Work")}</>}
          note="Six builds that carry the proof. Hover, tap or focus a box to reveal its visual."
        />
        <div className="mt-8 grid gap-6 pr-2 md:grid-cols-2 md:pr-0">
          {data.featured.map((p, i) => (
            <Reveal key={p.id} delay={(i % 2) * 80} className="min-w-0">
              <article className="group relative flex h-full flex-col border-[3px] border-[#0a0a0a] bg-white shadow-[8px_8px_0_#0a0a0a] transition-all duration-300 hover:-translate-y-1 hover:shadow-[12px_12px_0_#0a0a0a] focus-within:-translate-y-1 focus-within:shadow-[12px_12px_0_#0a0a0a]">
                <HoverMedia
                  project={p}
                  accent="#ffffff"
                  label="Hover — live visual"
                  className="h-[150px] w-full border-b-[3px] sm:h-auto sm:aspect-[21/10] sm:max-h-[260px] border-[#0a0a0a] grayscale transition-[filter] duration-500 group-hover:grayscale-0 group-focus-within:grayscale-0"
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="border-2 border-[#0a0a0a] bg-[#f4f4f0] px-2.5 py-1 font-mono text-[11px] font-bold tracking-[0.14em] whitespace-nowrap uppercase">
                      {p.category}
                    </span>
                    <span className="font-mono text-sm font-black" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[clamp(1.375rem,2.2vw,1.75rem)] leading-tight font-black tracking-tight break-words uppercase">
                    <ProjectTitleLink project={p} />
                  </h3>
                  <p className="mt-2 text-[15px] leading-snug font-medium text-black/80">{p.description}</p>
                  <ul className="mt-auto flex flex-wrap gap-2 pt-4">
                    {splitList(p.techStack).map((t) => (
                      <li key={t} className="border-2 border-[#0a0a0a] bg-[#f4f4f0] px-2.5 py-1 font-mono text-[11px] font-bold tracking-[0.08em] uppercase">
                        {t}
                      </li>
                    ))}
                  </ul>
                  <ProjectLinks project={p} github={s.github} className="pt-4 font-mono text-[13px] font-bold tracking-[0.1em] uppercase" />
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {data.archive.length > 0 && (
          <div className="mt-12 pr-2 md:pr-0">
            <h3 className="text-[clamp(1.75rem,4vw,2.75rem)] font-black tracking-tight uppercase">{settingText(data, "headingArchive", "More builds")}</h3>
            <p className="mt-1 font-semibold text-black/60">Earlier work, kept short — the archive behind the selected six.</p>
            <ul className="mt-6 border-[3px] border-[#0a0a0a] bg-white shadow-[8px_8px_0_#0a0a0a]">
              {data.archive.map((p) => (
                <li
                  key={p.id}
                  className="relative grid gap-1 border-b-2 border-[#0a0a0a] px-5 py-4 transition-colors last:border-b-0 hover:bg-[#f4f4f0] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6 sm:px-6"
                >
                  <div className="min-w-0">
                    <span className="text-lg font-extrabold break-words"><ProjectTitleLink project={p} /></span>
                    <span className="text-black/70"> — {p.description}</span>
                    <ProjectLinks project={p} github={s.github} className="mt-1 font-mono text-[13px] font-bold tracking-[0.1em] uppercase" />
                  </div>
                  <span className="font-mono text-[11px] font-bold tracking-[0.14em] whitespace-nowrap uppercase">{p.category}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Fields */}
      <section id="fields" className="scroll-mt-24 border-y-[3px] border-[#0a0a0a] bg-white">
        <div className="mx-auto max-w-[1440px] px-5 py-11 sm:px-8 sm:py-20 lg:px-14">
          <SecHead index="02" title={<>{numberWord(fields.length)} fields, <span className="text-outline">one builder</span></>} />
          <div className="mt-8 grid gap-5 pr-2 sm:grid-cols-2 lg:grid-cols-3 lg:pr-0">
            {fields.map((f, i) => (
              <Reveal
                key={f.name}
                delay={i * 80}
                className={`min-w-0 border-[3px] border-[#0a0a0a] shadow-[8px_8px_0_#0a0a0a] ${
                  i === 2 ? "sm:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <div className={`h-full p-6 sm:p-7 ${i === 1 ? "bg-[#0a0a0a] text-white" : "bg-[#f4f4f0]"}`}>
                  <p className="font-mono text-[13px] font-bold tracking-[0.16em] uppercase opacity-70">
                    Field 0{i + 1}
                  </p>
                  <h3 className="mt-3 text-[clamp(1.625rem,3vw,2.625rem)] leading-[1.02] font-black tracking-tight break-words uppercase">{f.name}</h3>
                  <p className="mt-4 leading-relaxed font-medium opacity-85">{f.blurb}</p>
                  <ul className="mt-6 space-y-2.5 font-bold">
                    {f.points.map((pt) => (
                      <li key={pt} className="flex gap-2.5">
                        <span aria-hidden="true">■</span>
                        <span className="min-w-0">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* About + skills */}
      <section id="about" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-11 sm:px-8 sm:py-20 lg:px-14">
        <SecHead index="03" title={<>About <span className="text-outline">me</span></>} note="The short version — the work above is the proof." />
        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal className="min-w-0">
            <p className="max-w-[56ch] text-[clamp(1.15rem,2vw,1.45rem)] leading-relaxed font-bold">{s.about}</p>
            <ul className="mt-7 max-w-[64ch] space-y-3.5 leading-relaxed font-medium">
              {splitLines(s.aboutBullets ?? "").map((b) => (
                <li key={b} className="flex gap-3">
                  <span className="mt-0.5 shrink-0 text-sm" aria-hidden="true">■</span>
                  <span className="min-w-0">{b}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100} className="min-w-0">
            <h3 className="font-mono text-[13px] font-bold tracking-[0.2em] uppercase">
              [04] The toolbox
            </h3>
            <div className="mt-4">
              {data.skillCategories.map((cat, i) => (
                <div
                  key={cat.id}
                  className={`grid gap-3 border-t-[3px] border-[#0a0a0a] py-6 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-8 ${
                    i === data.skillCategories.length - 1 ? "border-b-[3px]" : ""
                  }`}
                >
                  <h4 className="text-xl leading-tight font-black tracking-tight break-words uppercase">
                    <span className="mb-1.5 block font-mono text-xs tracking-[0.16em] text-black/55">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {cat.name}
                  </h4>
                  <ul className="flex flex-wrap content-start gap-2">
                    {splitList(cat.skills).map((sk) => (
                      <li
                        key={sk}
                        className="border-2 border-[#0a0a0a] bg-white px-3 py-1.5 font-mono text-xs font-bold tracking-[0.08em] uppercase transition-colors hover:bg-[#0a0a0a] hover:text-white"
                      >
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
      <section id="record" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 pb-12 sm:px-8 sm:pb-16 lg:px-14">
        <SecHead
          index="05"
          title={<>Experience <span className="text-outline">&amp; credentials</span></>}
          note="Where the work happened, and the credentials behind it."
        />
        <div className="mt-8 grid gap-10 lg:grid-cols-3 lg:gap-10">
          {(
            [
              { heading: "Experience", items: data.experience, title: (e: (typeof data.experience)[number]) => e.role, org: (e: (typeof data.experience)[number]) => e.org },
              { heading: "Education", items: data.education, title: (e: (typeof data.education)[number]) => e.degree, org: (e: (typeof data.education)[number]) => e.school },
            ] as const
          ).map((col) => (
            <div key={col.heading} className="min-w-0">
              <h3 className="border-b-[3px] border-[#0a0a0a] pb-3.5 font-mono text-[13px] font-bold tracking-[0.2em] uppercase">
                {col.heading}
              </h3>
              {col.items.map((e) => (
                <Reveal key={e.id}>
                  <article className="border-b-2 border-[#0a0a0a] px-1 py-6">
                    <p className="inline-block bg-[#0a0a0a] px-2.5 py-1 font-mono text-[11px] font-bold tracking-[0.14em] text-white uppercase">
                      {e.period}
                    </p>
                    <h4 className="mt-3.5 text-[clamp(1.4rem,2.8vw,2.1rem)] leading-tight font-black tracking-tight uppercase">
                      {col.title(e as never)}
                    </h4>
                    <p className="mt-1 font-bold text-black/55">{col.org(e as never)}</p>
                    <ul className="mt-4 space-y-2.5 leading-relaxed font-medium">
                      {splitLines(e.bullets).map((b) => (
                        <li key={b} className="flex gap-2.5">
                          <span className="shrink-0 text-sm" aria-hidden="true">■</span>
                          <span className="min-w-0">{b}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ))}
            </div>
          ))}
          <div className="min-w-0 pr-2 md:pr-0">
            <h3 className="border-b-[3px] border-[#0a0a0a] pb-3.5 font-mono text-[13px] font-bold tracking-[0.2em] uppercase">
              Certifications
            </h3>
            <div className="mt-6 space-y-5">
              {data.certifications.map((c) => (
                <Reveal key={c.id}>
                  <article className="border-[3px] border-[#0a0a0a] bg-white p-5 shadow-[5px_5px_0_#0a0a0a] transition-all duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#0a0a0a]">
                    <h4 className="text-lg leading-tight font-black break-words uppercase">{c.name}</h4>
                    <p className="mt-1 font-mono text-xs font-bold tracking-wide text-black/55 uppercase">
                      {[c.issuer, c.period].filter(Boolean).join(" · ")}
                    </p>
                    {c.description && <p className="mt-2 leading-relaxed font-medium text-black/80">{c.description}</p>}
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <DesignPreviewStrip data={data} />

      {/* Contact */}
      <section id="contact" className="scroll-mt-16 border-t-[3px] border-[#0a0a0a] bg-[#0a0a0a] text-white [--outline:#ffffff]">
        <div className="mx-auto max-w-[1440px] px-5 pt-11 sm:px-8 sm:pt-20 lg:px-14">
          <SecHead
            dark
            index="06"
            title={<>Let&apos;s <span className="text-outline">talk.</span></>}
            note="Koi opportunity hai zehen mein? The fastest way to reach me is email."
          />
          <div className="grid items-start gap-10 py-10 sm:py-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div className="min-w-0">
              <p className="max-w-[48ch] text-[clamp(1.1rem,2vw,1.4rem)] leading-relaxed font-bold text-white/90">
                {s.heroIntro}
              </p>
              <a
                href={`mailto:${s.email}`}
                className="mt-8 block max-w-full text-[clamp(1rem,2.6vw,1.9rem)] leading-tight font-black break-all uppercase underline decoration-4 underline-offset-8 transition-colors hover:bg-white hover:text-black focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                {s.email}
              </a>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-live="polite"
                  className="inline-flex min-h-[48px] items-center border-[3px] border-white bg-[#0a0a0a] px-5 py-2 font-mono text-sm font-bold tracking-[0.1em] uppercase shadow-[5px_5px_0_#fff] transition-all duration-150 hover:translate-x-[3px] hover:translate-y-[3px] hover:bg-white hover:text-black hover:shadow-[2px_2px_0_#fff] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {copied ? "Copied ✓" : "Copy email ⧉"}
                </button>
                <CvButton
                  data={data}
                  className="inline-flex min-h-[48px] items-center border-[3px] border-white bg-white px-5 py-2 font-mono text-sm font-bold tracking-[0.1em] text-black uppercase shadow-[5px_5px_0_rgba(255,255,255,0.45)] transition-all duration-150 hover:translate-x-[3px] hover:translate-y-[3px] hover:bg-black hover:text-white hover:shadow-[2px_2px_0_rgba(255,255,255,0.45)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white"
                />
              </div>
              <div className="mt-11 grid border-[3px] border-white sm:grid-cols-2">
                <div className="min-w-0 p-5">
                  <h3 className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase opacity-70">Availability</h3>
                  <p className="mt-2 font-bold">{s.availability}</p>
                </div>
                <div className="min-w-0 border-white p-5 max-sm:border-t-2 sm:border-l-2">
                  <h3 className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase opacity-70">Follow me</h3>
                  <SocialLinks data={data} className="mt-2 font-mono text-[13px] font-bold tracking-[0.12em] uppercase" />
                </div>
              </div>
            </div>
            <div className="min-w-0 pr-3 lg:pr-0">
              <div className="border-4 border-white bg-[#f4f4f0] p-6 text-[#0a0a0a] shadow-[12px_12px_0_#fff] sm:p-9">
                <h3 className="mb-6 text-[clamp(1.6rem,3vw,2rem)] font-black tracking-tight uppercase">
                  Send a message
                </h3>
                <ContactForm
                  inputClass="w-full min-h-[52px] rounded-none border-[3px] border-[#0a0a0a] bg-white px-3.5 py-3 font-semibold text-black placeholder:text-black/40 outline-none transition-shadow focus:shadow-[5px_5px_0_#0a0a0a]"
                  buttonClass="inline-flex min-h-[52px] w-full items-center justify-center border-[3px] border-[#0a0a0a] bg-[#0a0a0a] px-8 font-mono text-sm font-bold tracking-[0.1em] text-white uppercase shadow-[5px_5px_0_rgba(10,10,10,0.35)] transition-all duration-150 hover:translate-x-[3px] hover:translate-y-[3px] hover:bg-white hover:text-black hover:shadow-[2px_2px_0_rgba(10,10,10,0.35)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#0a0a0a] disabled:opacity-50"
                  labelClass="mb-2 block font-mono text-xs font-bold tracking-[0.16em] uppercase"
                />
              </div>
            </div>
          </div>
        </div>
        <footer className="border-t-[3px] border-white">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 pt-6 pb-6 font-mono text-xs font-bold tracking-[0.14em] uppercase sm:px-8 lg:px-14">
            <span>© {new Date().getFullYear()} {s.name} ■ Black. White. Done.</span>
            <span className="hidden md:inline">{s.availability}</span>
            <a href="#top" className="py-2 underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white">
              Back to top ↑
            </a>
          </div>
        </footer>
      </section>
    </main>
  );
}
