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

/* Preview palette (portfolio-fourth-style-preview): lavender paper, ink
   outlines, candy tiles, hard offset shadows. */
const INK = "#16130e";
const TILE =
  "[animation-fill-mode:backwards] rounded-3xl border-[2.5px] border-[#16130e] bg-[#fffdf7] shadow-[5px_5px_0_#16130e] transition duration-300 hover:-translate-y-1 hover:shadow-[8px_8px_0_#16130e] sm:shadow-[7px_7px_0_#16130e] sm:hover:shadow-[10px_10px_0_#16130e]";
const FIELD_TILES = ["#5ec2ff", "#ff6b4a", "#35d99a"];
const CHIP_COLORS = ["#ffc900", "#35d99a", "#ff9ec6", "#5ec2ff", "#ffd6a5", "#b8a9ff"];

const ROLE_BGS = ["#5ec2ff", "#ff6b4a", "#35d99a", "#ffc900"];

const NAV: [string, string][] = [
  ["Fields", "#fields"],
  ["Work", "#work"],
  ["About", "#about"],
  ["Experience", "#experience"],
  ["Contact", "#contact"],
];

function categoryColor(category: string, fields: FieldInfo[]): string {
  const i = fields.findIndex((f) => f.name === category);
  return FIELD_TILES[i] ?? "#ffc900";
}

function SectionHead({ no, title, highlightWord, highlight, sub }: { no: string; title: string; highlightWord?: string; highlight: string; sub?: string }) {
  return (
    <Reveal>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <span className="rounded-full border-[2.5px] border-[#16130e] bg-white px-3 py-0.5 font-mono text-sm font-black shadow-[3px_3px_0_#16130e]">
          {no}
        </span>
        <h2 className="text-[30px] font-black tracking-tight uppercase sm:text-6xl">
          {title}
          {highlightWord && (
            <>
              {" "}
              <span className="inline-block -rotate-1 rounded-xl border-[2.5px] border-[#16130e] px-3 shadow-[4px_4px_0_#16130e]" style={{ background: highlight }}>
                {highlightWord}
              </span>
            </>
          )}
        </h2>
      </div>
      {sub && <p className="mt-4 max-w-xl text-lg font-medium opacity-75">{sub}</p>}
    </Reveal>
  );
}

export default function BentoPop({ data }: { data: SiteData; entryKey?: number }) {
  const s = data.settings;
  const fields = getFields(data);
  const roles = roleWords(data);
  const [role, setRole] = useState(0);
  const rolesLength = roles.length;
  useEffect(() => {
    const t = setInterval(() => setRole((r) => (r + 1) % rolesLength), 2400);
    return () => clearInterval(t);
  }, [rolesLength]);

  const nm = nameParts(data);
  const firstName = nm.first;
  const lastName = nm.rest;

  return (
    <main
      className="overflow-x-clip text-[#16130e]"
      style={{
        backgroundColor: "#f1edff",
        backgroundImage: "radial-gradient(#c9b8ff 1.6px, transparent 1.6px)",
        backgroundSize: "22px 22px",
      }}
    >
      <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 sm:px-8">
        <a
          href="#top"
          className="rounded-full border-[2.5px] border-[#16130e] bg-[#ffc900] px-4 py-1.5 font-black tracking-tight shadow-[4px_4px_0_#16130e] transition hover:-translate-y-0.5"
        >
          {nm.initials}<span className="text-[#ff6b4a]">.</span>
        </a>
        <nav className="hidden gap-1.5 font-semibold md:flex xl:gap-2.5" aria-label="Primary">
          {NAV.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="rounded-full border-2 border-[#16130e] bg-white px-3 py-1.5 text-[13px] transition hover:-translate-y-0.5 hover:bg-[#16130e] xl:px-4 xl:text-sm hover:text-white"
            >
              {label}
            </a>
          ))}
        </nav>
        <span className="flex items-center gap-2">
          {s.availability && (
            <span className="hidden items-center gap-2 rounded-full border-2 border-[#16130e] bg-[#35d99a] px-4 py-1.5 text-sm font-bold whitespace-nowrap shadow-[3px_3px_0_#16130e] xl:flex">
              <span className="animate-pulse-dot h-2 w-2 shrink-0 rounded-full bg-[#16130e]" />
              {s.availability}
            </span>
          )}
          <MobileNav
            links={NAV}
            buttonClassName="rounded-full border-2 border-[#16130e] bg-white px-3 py-1.5 text-sm font-bold uppercase shadow-[3px_3px_0_#16130e] md:hidden"
            panelClassName="rounded-2xl border-[2.5px] border-[#16130e] bg-[#fffdf7] text-[#16130e] shadow-[6px_6px_0_#16130e]"
          />
        </span>
      </header>

      {/* Bento hero: main tile + photo tile + four stat tiles, popping in staggered. */}
      <section id="top" className="mx-auto max-w-7xl px-5 pb-10 sm:px-8 sm:pb-12">
        <div className="grid gap-5 min-[641px]:grid-cols-12">
          <div className={`${TILE} pop-in relative overflow-hidden p-6 sm:p-10 min-[641px]:col-span-7`} style={{ background: "#fffdf7" }}>
            <span className="pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full border-[2.5px] border-[#16130e] bg-[#ff9ec6] opacity-60" aria-hidden="true" />
            <div className="relative">
              {s.availability && (
                <span className="animate-wiggle inline-flex items-center gap-2 rounded-full border-2 border-[#16130e] bg-[#35d99a] px-3.5 py-1.5 font-mono text-xs font-bold tracking-wide uppercase shadow-[3px_3px_0_#16130e]">
                  <span className="animate-pulse-dot h-2 w-2 rounded-full bg-[#16130e]" />
                  {s.availability}
                </span>
              )}
              <h1 className="mt-5 leading-[0.9] font-black tracking-tighter uppercase">
                <span className="hero-line">
                  <span className="text-[clamp(2.375rem,6.8vw,5.8rem)]">{firstName}</span>
                </span>
                {lastName && (
                  <span className="hero-line d1">
                    <span className="text-[clamp(2.375rem,6.8vw,5.8rem)]">
                      {lastName}
                      <span className="text-[#ff6b4a]">.</span>
                    </span>
                  </span>
                )}
              </h1>
              <p className="fade-up d1 mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-lg font-bold">
                <span>I&apos;m a</span>
                <span
                  key={role}
                  className="word-swap inline-block rounded-[10px] border-2 border-[#16130e] px-3.5 py-0.5 shadow-[3px_3px_0_#16130e]"
                  style={{ background: ROLE_BGS[role % ROLE_BGS.length], color: INK }}
                  aria-live="polite"
                >
                  {roles[role % roles.length]}
                </span>
              </p>
              <p className="fade-up d2 mt-4 max-w-lg text-lg leading-relaxed font-medium opacity-85">{s.heroIntro}</p>
              <p className="fade-up d2 mt-3 font-mono text-xs font-bold tracking-[0.2em] uppercase opacity-60">{s.tagline}</p>
              <div className="fade-up d3 mt-7 flex flex-wrap gap-3">
                <a
                  href="#work"
                  className="rounded-full border-[2.5px] border-[#16130e] bg-[#16130e] px-6 py-2.5 font-bold text-white shadow-[4px_4px_0_rgba(22,19,14,0.35)] transition hover:-translate-y-0.5 hover:opacity-90"
                >
                  See the work ↓
                </a>
                <CvButton
                  data={data}
                  className="rounded-full border-[2.5px] border-[#16130e] bg-[#ffc900] px-6 py-2.5 font-bold shadow-[4px_4px_0_#16130e] transition hover:-translate-y-0.5 hover:bg-[#16130e] hover:text-white"
                />
              </div>
            </div>
          </div>

          <div className={`${TILE} pop-in group relative mx-auto aspect-[4/5] w-full max-w-[230px] overflow-hidden min-[641px]:mx-0 min-[641px]:self-start lg:aspect-auto lg:min-h-[380px] lg:self-stretch min-[641px]:max-w-none min-[641px]:col-span-5`} style={{ animationDelay: "0.12s" }}>
            <PortraitImage
              src={s.photoUrl || "/noushad.jpg"}
              alt={s.name}
              priority
              className="absolute inset-0 h-full w-full object-cover object-[50%_12%] transition duration-700 group-hover:scale-[1.045]"
            />
            <span className="absolute top-4 right-4 rotate-2 rounded-full border-2 border-[#16130e] bg-white px-3 py-1 font-mono text-[10px] font-black tracking-[0.18em] uppercase shadow-[3px_3px_0_#16130e]">
              Bento Pop ★
            </span>
            <span className="animate-wiggle absolute bottom-4 left-4 -rotate-2 rounded-2xl border-2 border-[#16130e] bg-[#ffc900] px-4 py-2 shadow-[4px_4px_0_#16130e]">
              <span className="block font-black">proof, not promises ★</span>
              <span className="block text-xs font-bold opacity-70">systems, not screens</span>
            </span>
          </div>

          <StatsRow data={data}
            className="gap-5 min-[641px]:col-span-12"
            itemClassName="pop-in [animation-fill-mode:backwards] rounded-3xl border-[2.5px] border-[#16130e] p-4 shadow-[5px_5px_0_#16130e] transition duration-300 hover:-translate-y-1 hover:-rotate-1 hover:shadow-[8px_8px_0_#16130e] sm:p-6 sm:shadow-[7px_7px_0_#16130e] [&:nth-child(1)]:bg-[#5ec2ff] [&:nth-child(1)]:[animation-delay:0.24s] [&:nth-child(2)]:bg-[#ffc900] [&:nth-child(2)]:[animation-delay:0.32s] [&:nth-child(3)]:bg-[#35d99a] [&:nth-child(3)]:[animation-delay:0.4s] [&:nth-child(4)]:bg-[#ff9ec6] [&:nth-child(4)]:[animation-delay:0.48s]"
            numberClassName="text-[28px] font-black tracking-tight sm:text-5xl"
            labelClassName="mt-1.5 font-mono text-xs font-bold tracking-wide uppercase"
            subClassName="mt-0.5 text-xs font-medium opacity-80"
          />
        </div>
      </section>

      {/* Marquee tape */}
      <div className="overflow-hidden py-3" aria-hidden="true">
        <div className="-rotate-[1.4deg] scale-[1.03] overflow-hidden border-y-[2.5px] border-[#16130e] bg-[#16130e] py-3 text-white">
          <div className="animate-marquee flex w-max gap-10 text-base font-black tracking-wide whitespace-nowrap uppercase hover:[animation-play-state:paused]">
            {[0, 1].map((n) => (
              <span key={n} className="flex gap-10">
                {Array.from(new Set(data.skillCategories.flatMap((c) => splitList(c.skills)))).slice(0, 10).map((t) => (
                  <span key={t}>
                    {t} <span className="text-[#ffc900]">★</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Fields */}
      <section id="fields" className="mx-auto max-w-7xl scroll-mt-10 px-5 py-11 sm:px-8 sm:py-16">
        <SectionHead no="01" title={`${numberWord(fields.length)} fields,`} highlightWord="one builder" highlight="#ff9ec6" sub="Most developers pick one lane. My work sits where these meet." />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {fields.map((f, i) => (
            <Reveal key={f.name} delay={i * 90} className="h-full">
              <article className={`${TILE} h-full p-6`} style={{ background: FIELD_TILES[i], color: INK }}>
                <p className="font-mono text-4xl font-black opacity-60">0{i + 1}</p>
                <h3 className="mt-3 text-2xl font-black tracking-tight uppercase">{f.name}</h3>
                <p className="mt-3 leading-relaxed font-medium opacity-90">{f.blurb}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {f.points.map((pt) => (
                    <li key={pt} className="rounded-full border-2 border-[#16130e] bg-white/85 px-3 py-1 text-xs font-bold text-[#16130e]">
                      {pt}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Work */}
      <section id="work" className="mx-auto max-w-7xl scroll-mt-10 px-5 pb-11 sm:px-8 sm:pb-16">
        <SectionHead
          no="02"
          title="Selected"
          highlightWord="work"
          highlight="#5ec2ff"
          sub="Six builds that carry the proof. Hover, tap or focus a card to preview its picture and animation."
        />
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.featured.map((p, i) => (
            <Reveal key={p.id} delay={(i % 3) * 80} className="h-full">
              <article className={`${TILE} group relative flex h-full flex-col overflow-hidden`}>
                <div className="border-b-[2.5px] border-[#16130e]">
                  <HoverMedia project={p} accent={categoryColor(p.category, fields)} label="Hover — live visual" className="h-[160px] w-full sm:h-auto sm:aspect-[16/10] sm:max-h-[205px]" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span
                    className="self-start rounded-full border-2 border-[#16130e] px-3 py-0.5 font-mono text-[11px] font-black tracking-widest uppercase"
                    style={{ background: categoryColor(p.category, fields), color: INK }}
                  >
                    {p.category}
                  </span>
                  <h3 className="mt-3 text-[22px] leading-tight sm:text-2xl font-black tracking-tight"><ProjectTitleLink project={p} /></h3>
                  <p className="mt-2 text-sm leading-relaxed font-medium opacity-80">{p.description}</p>
                  <div className="mt-auto pt-3">
                    <p className="font-mono text-[11px] leading-relaxed font-bold tracking-wider uppercase opacity-75">
                      {splitList(p.techStack).join(" · ")}
                    </p>
                    <div className="min-h-7 pt-2">
                      <ProjectLinks project={p} github={s.github} className="font-black" />
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {data.archive.length > 0 && (
          <Reveal className="mt-10">
            <div className={`${TILE} p-7`}>
              <h3 className="text-2xl font-black tracking-tight uppercase">
                {settingText(data, "headingArchive", "More builds")} <span className="text-[#ff6b4a]">★</span>
              </h3>
              <ul className="mt-4 grid gap-x-10 gap-y-3 md:grid-cols-2">
                {data.archive.map((p) => (
                  <li key={p.id} className="relative font-medium">
                    <span className="font-black"><ProjectTitleLink project={p} /></span>
                    <span className="opacity-80"> — {p.description}</span>
                    <ProjectLinks project={p} github={s.github} className="mt-1 text-sm font-black" />
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}
      </section>

      {/* About + toolbox */}
      <section id="about" className="mx-auto max-w-7xl scroll-mt-10 px-5 pb-11 sm:px-8 sm:pb-16">
        <SectionHead no="03" title="About" highlightWord="me" highlight="#35d99a" sub="The short version — the work above is the proof." />
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <Reveal className="h-full">
            <div className={`${TILE} h-full p-8`} style={{ background: "#35d99a" }}>
              <h3 className="text-3xl font-black tracking-tight uppercase">About me</h3>
              <p className="mt-4 text-lg leading-relaxed font-medium">{s.about}</p>
              <ul className="mt-5 space-y-3">
                {splitLines(s.aboutBullets ?? "").map((b) => (
                  <li key={b} className="flex gap-3 leading-relaxed font-medium">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#16130e] bg-white text-[11px] font-black">
                      ✓
                    </span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={100} className="h-full">
            <div className={`${TILE} h-full p-8`}>
              <h3 className="text-3xl font-black tracking-tight uppercase">
                The <span className="inline-block -rotate-1 rounded-lg border-2 border-[#16130e] bg-[#b8a9ff] px-2 shadow-[3px_3px_0_#16130e]">toolbox</span>
              </h3>
              <div className="mt-6 space-y-6">
                {data.skillCategories.map((cat, ci) => (
                  <div key={cat.id}>
                    <h4 className="font-mono text-xs font-black tracking-[0.25em] uppercase">{cat.name}</h4>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {splitList(cat.skills).map((sk) => (
                        <span
                          key={sk}
                          className="rounded-full border-2 border-[#16130e] px-3.5 py-1 text-sm font-bold transition hover:-translate-y-0.5"
                          style={{ background: CHIP_COLORS[ci % CHIP_COLORS.length] }}
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Experience */}
      <section id="experience" className="mx-auto max-w-7xl scroll-mt-10 px-5 pb-11 sm:px-8 sm:pb-16">
        <SectionHead no="04" title="Experience &" highlightWord="credentials" highlight="#ff6b4a" sub="Where the work happened, and the credentials behind it." />
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <Reveal className="h-full">
            <div className={`${TILE} h-full space-y-8 p-7`}>
              {data.experience.map((e) => (
                <div key={e.id}>
                  <span className="rounded-full border-2 border-[#16130e] bg-[#ffc900] px-3 py-0.5 font-mono text-[11px] font-black tracking-widest uppercase">
                    {e.period}
                  </span>
                  <h3 className="mt-3 text-xl font-black">{e.role}</h3>
                  <p className="font-medium opacity-65">{e.org}</p>
                  <ul className="mt-3 space-y-2">
                    {splitLines(e.bullets).map((b) => (
                      <li key={b} className="flex gap-2.5 text-sm leading-relaxed font-medium">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16130e]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={90} className="h-full">
            <div className={`${TILE} h-full space-y-8 p-7`}>
              {data.education.map((e) => (
                <div key={e.id}>
                  <span className="rounded-full border-2 border-[#16130e] bg-[#ff9ec6] px-3 py-0.5 font-mono text-[11px] font-black tracking-widest uppercase">
                    {e.period}
                  </span>
                  <h3 className="mt-3 text-xl font-black">{e.degree}</h3>
                  <p className="font-medium opacity-65">{e.school}</p>
                  <ul className="mt-3 space-y-2">
                    {splitLines(e.bullets).map((b) => (
                      <li key={b} className="flex gap-2.5 text-sm leading-relaxed font-medium">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16130e]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={180} className="h-full">
            <div className={`${TILE} h-full space-y-5 p-7`} style={{ background: "#ffd6a5" }}>
              <h3 className="text-xl font-black uppercase">Certifications</h3>
              {data.certifications.map((c) => (
                <div key={c.id} className="rounded-2xl border-2 border-[#16130e] bg-white/70 p-4">
                  <p className="font-black">{c.name}</p>
                  <p className="text-sm font-medium opacity-65">{[c.issuer, c.period].filter(Boolean).join(" · ")}</p>
                  {c.description && <p className="mt-0.5 text-sm leading-relaxed font-medium opacity-80">{c.description}</p>}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <DesignPreviewStrip data={data} />

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-7xl scroll-mt-10 px-5 pb-2 sm:px-8">
        <Reveal>
          <div className={`${TILE} grid gap-10 p-7 sm:p-12 lg:grid-cols-2`} style={{ background: "#ffc900" }}>
            <div className="min-w-0">
              <span className="rounded-full border-[2.5px] border-[#16130e] bg-white px-3 py-0.5 font-mono text-sm font-black shadow-[3px_3px_0_#16130e]">
                05
              </span>
              <h2 className="mt-4 text-[40px] font-black tracking-tighter uppercase sm:text-7xl">
                Let&apos;s talk <span className="text-[#ff6b4a]">★</span>
              </h2>
              {s.availability && <p className="mt-4 max-w-md text-lg font-medium opacity-80">{s.availability} — the fastest way to reach me is email.</p>}
              {s.email && (
                <a
                  href={`mailto:${s.email}`}
                  className="mt-5 inline-block max-w-full rounded-full border-[2.5px] border-[#16130e] bg-white px-5 py-2 font-bold break-all shadow-[4px_4px_0_#16130e] transition hover:-translate-y-0.5 hover:bg-[#16130e] hover:text-white"
                >
                  {s.email}
                </a>
              )}
              <SocialLinks data={data} className="mt-7 font-black" />
              <div>
                <CvButton
                  data={data}
                  className="mt-6 inline-block rounded-full border-[2.5px] border-[#16130e] bg-white px-6 py-2.5 font-bold shadow-[4px_4px_0_#16130e] transition hover:-translate-y-0.5 hover:bg-[#16130e] hover:text-white"
                />
              </div>
            </div>
            <ContactForm
              inputClass="w-full rounded-2xl border-[2.5px] border-[#16130e] bg-white px-4 py-3 font-medium placeholder:text-black/40 outline-none focus:shadow-[4px_4px_0_#16130e]"
              buttonClass="rounded-full border-[2.5px] border-[#16130e] bg-[#16130e] px-8 py-3 font-bold text-white shadow-[4px_4px_0_rgba(22,19,14,0.35)] transition hover:opacity-85 disabled:opacity-50"
              labelClass="mb-1.5 block font-mono text-xs font-black tracking-[0.2em] uppercase"
            />
          </div>
        </Reveal>
        <footer className="px-2 py-8 text-center font-mono text-xs font-bold tracking-[0.25em] uppercase opacity-60">
          © {new Date().getFullYear()} {s.name} — {s.tagline}
        </footer>
      </section>
    </main>
  );
}
