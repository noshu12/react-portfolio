"use client";

import { useMemo, useState } from "react";
import type { SiteData } from "@/lib/types";
import { getFields, nameParts, numberWord, marqueeWords, settingText } from "@/lib/site-dynamic";
import { splitLines, splitList } from "@/lib/types";
import { ContactForm, CvButton, DesignPreviewStrip, HoverMedia, MobileNav, PortraitImage, ProjectLinks, ProjectTitleLink, Reveal, SocialLinks, StatsRow } from "./shared";

/* Preview palette: paper / ink / red / cobalt / mustard / green */
const INK = "#171512";
const PAPER = "#efe7d6";
const PAPER2 = "#f7f1e3";
const RED = "#d9381e";
const COBALT = "#173a8f";
const MUSTARD = "#e8a812";
const GREEN = "#1e7a4f";
const COLORS = [RED, COBALT, MUSTARD, GREEN, "#1d4ed8", RED];
const SHADOW = "0 18px 40px rgba(23,21,18,0.22), 0 3px 0 rgba(23,21,18,0.9)";
const TORN =
  "polygon(0 1.5%,4% 0,12% 1%,22% 0.2%,34% 1.2%,46% 0,58% 1%,70% 0.2%,82% 1.2%,92% 0,100% 1.5%,99.4% 12%,100% 26%,99.2% 42%,100% 58%,99.3% 74%,100% 88%,99.4% 100%,90% 99%,78% 100%,64% 99.1%,50% 100%,36% 99%,24% 100%,12% 99.2%,2% 100%,0 98.6%,0.6% 84%,0 68%,0.7% 50%,0 34%,0.6% 18%)";
const TORN_SM =
  "polygon(0 4%,6% 0,18% 3%,32% 0,48% 3%,62% 0,78% 3%,90% 0,100% 4%,98.6% 30%,100% 58%,98.8% 100%,84% 96%,66% 100%,48% 96.5%,30% 100%,14% 96%,0 100%,1.2% 62%,0 34%)";
const NAV: [string, string][] = [
  ["Fields", "#fields"],
  ["Work", "#work"],
  ["About", "#about"],
  ["Skills", "#skills"],
  ["Experience", "#record"],
  ["Let's Talk ↗", "#contact"],
];
const TILTS = ["-rotate-[1.2deg]", "rotate-[1deg]", "-rotate-[0.7deg]", "rotate-[0.9deg]", "-rotate-1", "rotate-[1.3deg]"];

function Tape({ className = "", color = "rgba(232,214,160,0.82)" }: { className?: string; color?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 h-8 w-[104px] max-w-[45%] ${className}`}
      style={{
        backgroundColor: color,
        backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0 6px, transparent 6px 12px)",
        clipPath: "polygon(2% 12%,97% 0,100% 78%,95% 100%,4% 92%,0 30%)",
        boxShadow: "0 2px 6px rgba(0,0,0,0.14)",
      }}
    />
  );
}

function Kicker({ children, rotate = "-rotate-[1.6deg]" }: { children: React.ReactNode; rotate?: string }) {
  return (
    <span className={`inline-block ${rotate} px-3.5 py-1.5 font-mono text-xs font-bold tracking-[0.16em] uppercase`} style={{ background: INK, color: PAPER2 }}>
      {children}
    </span>
  );
}

export default function PaperCollage({ data }: { data: SiteData; entryKey?: number }) {
  const s = data.settings;
  const fields = getFields(data);
  const [filter, setFilter] = useState("all");
  const [tilt, setTilt] = useState<{ x: number; y: number } | null>(null);
  const categories = useMemo(
    () => Array.from(new Set(data.featured.map((p) => p.category).filter(Boolean))),
    [data.featured]
  );
  const shown = filter === "all" ? data.featured : data.featured.filter((p) => p.category === filter);
  const marquee = marqueeWords(data);
  const nm = nameParts(data);

  return (
    <main
      className="overflow-x-clip"
      style={{
        backgroundColor: PAPER,
        color: INK,
        backgroundImage:
          "radial-gradient(rgba(23,21,18,0.13) 1px, transparent 1.4px), linear-gradient(rgba(23,21,18,0.045) 1px, transparent 1px)",
        backgroundSize: "22px 22px, 100% 34px",
      }}
    >
      {/* Sticky zine nav */}
      <header className="sticky top-0 z-50 border-b-2 backdrop-blur-md" style={{ borderColor: INK, background: "rgba(239,231,214,0.92)" }}>
        <div className="mx-auto flex max-w-[1180px] items-center gap-3 px-5 py-3 sm:px-8">
          <a href="#top" className="-rotate-2 px-3.5 py-1.5 font-grotesk text-xl font-black tracking-wide uppercase" style={{ background: INK, color: PAPER2 }}>
            {nm.initials}<span style={{ color: MUSTARD }}>.</span>
          </a>
          <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Sections">
            {NAV.map(([label, href], i) => (
              <a
                key={href}
                href={href}
                className={
                  i === NAV.length - 1
                    ? "ml-2 rotate-[1.5deg] px-4 py-2.5 text-[13.5px] font-bold tracking-wide text-white uppercase shadow-[3px_3px_0_#171512] transition hover:rotate-0 hover:bg-[#171512]"
                    : "px-3 py-2.5 text-[13.5px] font-bold tracking-wide uppercase transition hover:-rotate-[1.5deg] hover:bg-[#e8a812]"
                }
                style={i === NAV.length - 1 ? { background: RED } : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          <span className="ml-auto md:hidden">
            <MobileNav
              links={NAV}
              buttonClassName="border-2 border-[#171512] bg-[#e8a812] px-3 py-1.5 text-sm font-black uppercase shadow-[3px_3px_0_#171512] md:hidden"
              panelClassName="border-2 border-[#171512] bg-[#f7f1e3] text-[#171512] shadow-[6px_6px_0_rgba(23,21,18,0.85)]"
            />
          </span>
        </div>
      </header>

      {/* Hero collage */}
      <section
        id="top"
        className="mx-auto max-w-[1180px] scroll-mt-20 px-5 pt-10 pb-4 sm:px-8 sm:pt-14"
        onMouseMove={(e) => {
          if (!window.matchMedia("(pointer:fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          const r = e.currentTarget.getBoundingClientRect();
          setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
        }}
        onMouseLeave={() => setTilt(null)}
      >
        <div className="flex flex-col gap-8 min-[641px]:grid min-[641px]:grid-cols-[1.25fr_0.75fr] min-[641px]:items-start min-[641px]:gap-8 md:gap-11">
          <div className="relative min-w-0 max-[641px]:contents">
            <span className="fade-up inline-flex -rotate-[1.4deg] max-[641px]:order-1 max-[641px]:self-start items-center gap-2.5 border-2 px-3.5 py-1.5 font-mono text-xs font-bold tracking-[0.14em] uppercase shadow-[4px_4px_0_#171512]" style={{ borderColor: INK, background: PAPER2 }}>
              <span className="animate-pulse-dot h-2.5 w-2.5 rounded-full" style={{ background: GREEN }} aria-hidden="true" />
              {s.availability} · Portfolio {new Date().getFullYear()}
            </span>
            <h1 className="mt-6 font-grotesk max-[641px]:order-2 leading-[0.9] font-black tracking-tight uppercase">
              <span className="hero-line"><span className="text-[clamp(2.5rem,10vw,9.25rem)]">{nm.first}</span></span>
              <span className="hero-line d1">
                <span className="text-[clamp(2.5rem,10vw,9.25rem)]">
                  <span style={{ color: "transparent", WebkitTextStroke: `3px ${INK}` }}>{nm.rest}</span>
                  <span style={{ color: RED }}>.</span>
                </span>
              </span>
            </h1>
            <div className="fade-up d2 mt-7 flex flex-wrap gap-2.5 max-[641px]:order-4" aria-label="Fields">
              {fields.map((f, i) => (
                <span
                  key={f.name}
                  className={`px-4 py-2 font-grotesk text-[clamp(0.95rem,2.2vw,1.4rem)] font-black tracking-wide text-white uppercase shadow-[4px_4px_0_#171512] transition duration-300 hover:-translate-y-1 hover:rotate-0 ${["-rotate-2", "rotate-[1.4deg]", "-rotate-1"][i % 3]}`}
                  style={{ background: [RED, COBALT, INK][i % 3] }}
                >
                  {f.name}
                </span>
              ))}
            </div>
            <p className="fade-up d2 mt-7 max-w-[600px] max-[641px]:order-5 text-[clamp(1.05rem,2vw,1.25rem)] leading-[1.62] font-medium">{s.heroIntro}</p>
            <p className="fade-up d3 mt-3 font-mono max-[641px]:order-6 text-xs font-bold tracking-[0.2em] uppercase opacity-70">{s.tagline}</p>
            <div className="fade-up d3 mt-8 flex flex-wrap gap-3.5 max-[641px]:order-7">
              <a href="#work" className="inline-flex min-h-[48px] -rotate-1 items-center border-2 px-6 py-3.5 text-sm font-extrabold tracking-wide uppercase shadow-[5px_5px_0_#d9381e] transition hover:-translate-y-[3px] hover:rotate-0 hover:shadow-[8px_8px_0_#d9381e]" style={{ borderColor: INK, background: INK, color: PAPER2 }}>
                See the work ↓
              </a>
              <CvButton data={data} className="inline-flex min-h-[48px] rotate-1 items-center border-2 border-[#171512] bg-[#f7f1e3] px-6 py-3.5 text-sm font-extrabold tracking-wide uppercase shadow-[5px_5px_0_#171512] transition hover:-translate-y-[3px] hover:rotate-0 hover:bg-[#e8a812] hover:shadow-[8px_8px_0_#171512]" />
            </div>
          </div>

          {/* Photo cutout with parallax tilt (desktop pointer) */}
          <div className="pop-in relative mx-auto max-[641px]:order-3 w-full max-w-[230px] px-3 pt-3 min-[641px]:max-w-none" style={{ animationDelay: "0.3s" }}>
            <div
              className="relative transition-transform duration-500 ease-out"
              style={{ transform: tilt ? `rotate(${2.4 + tilt.x * 2.2}deg) translate(${tilt.x * 10}px, ${tilt.y * 8}px)` : "rotate(2.4deg)" }}
            >
              <span className="absolute inset-[14px_-10px_-12px_14px] z-0" style={{ background: RED }} aria-hidden="true" />
              <span className="absolute inset-[-10px_14px_16px_-10px] z-0 opacity-90" style={{ background: COBALT }} aria-hidden="true" />
              <figure className="relative z-[2] bg-white p-3.5 pb-[52px]" style={{ boxShadow: SHADOW }}>
                <Tape className="-top-3.5 left-1/2 -translate-x-1/2 -rotate-3" />
                <div className="relative overflow-hidden">
                  <PortraitImage
                    src={s.photoUrl || "/noushad.jpg"}
                    alt={s.name}
                    priority
                    className="aspect-[3/3.55] w-full object-cover object-[50%_15%]"
                    style={{ filter: "grayscale(1) contrast(1.28) brightness(1.05)" }}
                  />
                  <span className="pointer-events-none absolute inset-0 mix-blend-multiply" aria-hidden="true" style={{ background: "linear-gradient(160deg, rgba(217,56,30,0.16), transparent 45%, rgba(23,58,143,0.20))" }} />
                  <span className="pointer-events-none absolute inset-0 opacity-50 mix-blend-multiply" aria-hidden="true" style={{ backgroundImage: "radial-gradient(rgba(23,21,18,0.85) 1.1px, transparent 1.7px)", backgroundSize: "5px 5px" }} />
                </div>
                <figcaption className="absolute bottom-3 left-4 -rotate-2 font-serif text-[26px] font-bold italic">
                  yeh main hun ✂
                </figcaption>
              </figure>
              <span
                className="absolute top-6 -right-1 z-[7] grid h-[104px] w-[104px] place-items-center rounded-full border-[3px] text-center font-mono text-[11.5px] leading-[1.45] font-bold tracking-[0.12em] uppercase sm:-right-3 sm:h-[118px] sm:w-[118px]"
                style={{ borderColor: RED, color: RED, background: "rgba(247,241,227,0.55)", transform: "rotate(13deg)" }}
                aria-hidden="true"
              >
                <span className="grid h-[86%] w-[86%] place-items-center rounded-full border-[1.5px] px-2" style={{ borderColor: RED }}>
                  Open to work
                </span>
              </span>
            </div>
            <p className="mt-7 -rotate-3 font-serif text-2xl font-bold italic" style={{ color: COBALT }}>
              systems, not screens!
            </p>
          </div>
        </div>

        {/* Stats torn band */}
        <section aria-label="Proof in numbers" className="relative mt-10 -rotate-[0.6deg] scale-[1.01] sm:mt-14" style={{ background: INK, color: PAPER2 }}>
          <StatsRow data={data}
            className="px-2 py-6 sm:py-8 [&>div:nth-child(1)>p:first-child]:text-[#e8a812] [&>div:nth-child(2)>p:first-child]:text-[#ff7a5c] [&>div:nth-child(3)>p:first-child]:text-[#7db4ff] [&>div:nth-child(4)>p:first-child]:text-[#6fe3a5]"
            itemClassName="border-r border-dashed border-[rgba(247,241,227,0.35)] px-3 py-1.5 text-center max-md:[&:nth-child(2)]:border-r-0 md:last:border-r-0"
            numberClassName="font-grotesk text-[clamp(1.75rem,6vw,4.25rem)] leading-none font-black"
            labelClassName="mt-2 font-mono text-[11.5px] font-bold tracking-[0.13em] uppercase opacity-85"
            subClassName="mt-0.5 text-[11px] opacity-80"
          />
        </section>
      </section>

      {/* Marquee */}
      <div className="mt-10 rotate-[0.5deg] scale-[1.01] overflow-hidden border-y-2" style={{ borderColor: INK, background: MUSTARD }} aria-hidden="true">
        <div className="animate-marquee flex w-max py-2.5">
          {[...marquee, ...marquee].map((m, i) => (
            <span key={i} className="px-5 font-grotesk text-[19px] font-black tracking-wide whitespace-nowrap uppercase">
              {m} <i className="not-italic" style={{ color: RED }}>✦</i>
            </span>
          ))}
        </div>
      </div>

      {/* Fields */}
      <section id="fields" className="mx-auto max-w-[1180px] scroll-mt-20 px-5 pt-11 sm:px-8 sm:pt-16">
        <Reveal>
          <Kicker>( 01 ) — <em className="not-italic" style={{ color: MUSTARD }}>What I do</em></Kicker>
          <h2 className="mt-5 font-grotesk text-[clamp(2rem,6.4vw,4.75rem)] leading-[0.95] font-black uppercase">
            {numberWord(fields.length)} fields,<br />
            <span style={{ color: RED }}>one</span>{" "}
            <span style={{ color: "transparent", WebkitTextStroke: `2.2px ${INK}` }}>builder</span>
          </h2>
        </Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {fields.map((f, i) => (
            <Reveal key={f.name} delay={i * 90} className="h-full">
              <article
                className={`relative flex h-full flex-col px-6 pt-8 pb-6 transition duration-500 hover:-translate-y-2 hover:rotate-0 ${["-rotate-[1.6deg]", "rotate-[1.2deg]", "-rotate-[0.8deg]"][i]}`}
                style={{ background: PAPER2, clipPath: TORN, boxShadow: SHADOW }}
              >
                <Tape className="-top-3.5 left-1/2 -translate-x-1/2 -rotate-3" />
                <p className="font-grotesk text-[48px] leading-none font-black" style={{ color: "transparent", WebkitTextStroke: `2px ${INK}` }} aria-hidden="true">
                  0{i + 1}
                </p>
                <h3 className="mt-3 font-grotesk text-[26px] leading-[1.05] font-black uppercase">{f.name}</h3>
                <span className="mt-4 block h-2.5" style={{ background: [RED, COBALT, MUSTARD][i] }} aria-hidden="true" />
                <p className="mt-4 leading-relaxed opacity-90">{f.blurb}</p>
                <ul className="mt-auto space-y-2 pt-4 font-medium">
                  {f.points.map((pt) => (
                    <li key={pt}><span className="font-black" style={{ color: RED }}>✂</span> {pt}</li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Work */}
      <section id="work" className="mx-auto max-w-[1180px] scroll-mt-20 px-5 pt-11 sm:px-8 sm:pt-16">
        <Reveal>
          <Kicker rotate="rotate-[1.2deg]">( 02 ) — <em className="not-italic" style={{ color: MUSTARD }}>{settingText(data, "headingWork", "Selected Work")}</em></Kicker>
          <h2 className="mt-5 font-grotesk text-[clamp(2rem,6.4vw,4.75rem)] leading-[0.95] font-black uppercase">
            Proof,<br />
            <span style={{ color: RED }}>not</span>{" "}
            <span style={{ color: "transparent", WebkitTextStroke: `2.2px ${INK}` }}>promises</span>
          </h2>
          <p className="mt-4 max-w-[640px] text-[17.5px] leading-[1.65] font-medium">
            Cut out, taped down, and ready to check — hover, tap or focus a clipping to reveal its picture.
          </p>
        </Reveal>

        <div className="mt-9 flex flex-wrap gap-2.5" role="group" aria-label="Filter projects">
          {["all", ...categories].map((c, i) => {
            const active = filter === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(c)}
                className={`min-h-[42px] border-2 px-4 py-2 font-mono text-xs font-black tracking-widest uppercase transition hover:-translate-y-0.5 hover:rotate-0 ${i % 2 ? "rotate-1" : "-rotate-1"}`}
                style={{
                  borderColor: INK,
                  clipPath: TORN_SM,
                  background: active ? INK : PAPER2,
                  color: active ? MUSTARD : INK,
                  boxShadow: "3px 3px 0 rgba(23,21,18,0.85)",
                }}
              >
                {c === "all" ? `All ${data.featured.length}` : c}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {shown.map((p) => {
            const i = data.featured.indexOf(p);
            const color = COLORS[i % COLORS.length];
            return (
              <Reveal key={p.id} delay={(i % 3) * 80} className="h-full">
                <article
                  className={`group relative flex h-full flex-col p-[14px] pb-4 transition duration-500 hover:-translate-y-2 hover:rotate-0 focus-within:-translate-y-2 focus-within:rotate-0 ${TILTS[i % TILTS.length]}`}
                  style={{ background: PAPER2, clipPath: TORN, boxShadow: SHADOW }}
                >
                  <Tape className={`-top-3.5 ${i % 2 ? "right-6 rotate-[6deg]" : "left-6 -rotate-[7deg]"}`} />
                  <HoverMedia project={p} accent={MUSTARD} label="hover — peek inside" className="h-[155px] w-full shrink-0 sm:h-auto sm:aspect-[16/10] sm:max-h-[185px]" />
                  <div className="flex flex-1 flex-col px-2 pt-4">
                    <span
                      className="inline-block -rotate-2 px-3 py-0.5 font-mono text-[11px] font-black tracking-widest uppercase"
                      style={{ background: color, color: color === MUSTARD ? INK : "#fff" }}
                    >
                      {String(i + 1).padStart(2, "0")} · {p.category}
                    </span>
                    <h3 className="mt-3 font-grotesk text-[21px] leading-tight font-black tracking-tight uppercase lg:text-2xl"><ProjectTitleLink project={p} /></h3>
                    <p className="mt-2 text-[15px] leading-snug opacity-90">{p.description}</p>
                    <ul className="mt-auto flex flex-wrap gap-1.5 pt-3.5" aria-label="Tech stack">
                      {splitList(p.techStack).map((t, ti) => (
                        <li
                          key={t}
                          className={`border px-2.5 py-1 font-mono text-[11px] font-bold tracking-wide uppercase transition hover:-translate-y-0.5 ${ti % 2 ? "rotate-1" : "-rotate-1"}`}
                          style={{ borderColor: "rgba(23,21,18,0.35)", background: PAPER }}
                        >
                          {t}
                        </li>
                      ))}
                    </ul>
                    <ProjectLinks project={p} github={s.github} className="pt-3 font-black" />
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
        {shown.length === 0 && (
          <p className="mt-10 -rotate-1 px-6 py-5 font-mono text-sm font-bold" style={{ background: PAPER2, clipPath: TORN }}>
            No clippings in this pile yet — try another filter.
          </p>
        )}

        {data.archive.length > 0 && (
          <Reveal className="mt-10">
            <div className="relative -rotate-[0.4deg] p-7 sm:p-8" style={{ background: PAPER2, clipPath: TORN, boxShadow: SHADOW }}>
              <Tape className="-top-3.5 right-10 rotate-[6deg]" />
              <h3 className="font-grotesk text-3xl font-black tracking-tight uppercase">More clippings</h3>
              <ul className="mt-4 grid gap-x-10 gap-y-3 md:grid-cols-2">
                {data.archive.map((p) => (
                  <li key={p.id} className="relative leading-relaxed">
                    <span className="font-black"><span style={{ color: RED }}>✂</span> <ProjectTitleLink project={p} /></span>
                    <span className="opacity-85"> — {p.description}</span>
                    <ProjectLinks project={p} github={s.github} className="mt-1 text-sm font-black" />
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}
      </section>

      {/* About + skills */}
      <section id="about" className="mx-auto max-w-[1180px] scroll-mt-20 px-5 pt-11 sm:px-8 sm:pt-16">
        <Reveal>
          <Kicker>( 03 ) — <em className="not-italic" style={{ color: MUSTARD }}>About &amp; experience</em></Kicker>
          <h2 className="mt-5 font-grotesk text-[clamp(2rem,6.4vw,4.75rem)] leading-[0.95] font-black uppercase">
            The builder, <span style={{ color: RED }}>on paper</span>
          </h2>
        </Reveal>
        <div className="mt-8 grid gap-7 lg:grid-cols-2">
          <Reveal>
            <article className="relative h-full -rotate-[0.8deg] p-8 transition duration-500 hover:rotate-0" style={{ background: PAPER2, clipPath: TORN, boxShadow: SHADOW }}>
              <Tape className="-top-3.5 left-10 -rotate-[7deg]" color="rgba(30,122,79,0.55)" />
              <h3 className="font-grotesk text-4xl font-black tracking-tight uppercase">About me</h3>
              <p className="mt-4 font-serif text-xl leading-relaxed italic">{s.about}</p>
              <ul className="mt-6 space-y-3">
                {splitLines(s.aboutBullets ?? "").map((b) => (
                  <li key={b} className="flex gap-3 leading-relaxed">
                    <span className="font-black" style={{ color: RED }}>✂</span> {b}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
          <Reveal delay={100}>
            <article id="skills" className="relative h-full rotate-[0.7deg] scroll-mt-24 p-8 transition duration-500 hover:rotate-0" style={{ background: INK, color: PAPER2, clipPath: TORN, boxShadow: SHADOW }}>
              <Tape className="-top-3.5 right-10 rotate-[6deg]" />
              <h3 className="font-grotesk text-4xl font-black tracking-tight uppercase">Toolbox clippings</h3>
              <div className="mt-6 space-y-6">
                {data.skillCategories.map((cat, ci) => (
                  <div key={cat.id}>
                    <h4 className="font-mono text-[11px] font-black tracking-[0.3em] uppercase" style={{ color: [MUSTARD, "#7db4ff", "#6fe3a5", "#ff7a5c"][ci % 4] }}>
                      {cat.name}
                    </h4>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {splitList(cat.skills).map((sk, si) => (
                        <span
                          key={sk}
                          className={`px-3 py-1 text-sm font-bold transition hover:-translate-y-0.5 hover:rotate-0 ${si % 2 ? "rotate-[1.2deg]" : "-rotate-[1.2deg]"}`}
                          style={{ background: PAPER2, color: INK }}
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      {/* Record */}
      <section id="record" className="mx-auto max-w-[1180px] scroll-mt-20 px-5 pt-11 sm:px-8 sm:pt-16">
        <Reveal>
          <Kicker rotate="rotate-[1.2deg]">( 04 ) — <em className="not-italic" style={{ color: MUSTARD }}>The record</em></Kicker>
          <h2 className="mt-5 inline-block rotate-[1.2deg] px-6 py-2 font-grotesk text-[clamp(1.875rem,6vw,4.25rem)] leading-none font-black tracking-tight text-white uppercase shadow-[6px_6px_0_rgba(23,21,18,0.85)]" style={{ background: RED }}>
            The Record
          </h2>
        </Reveal>
        <div className="mt-8 grid gap-7 lg:grid-cols-3">
          <div className="space-y-8">
            {data.experience.map((e) => (
              <Reveal key={e.id}>
                <article className="relative -rotate-[0.7deg] p-6 transition duration-500 hover:rotate-0" style={{ background: PAPER2, clipPath: TORN, boxShadow: SHADOW }}>
                  <span className="inline-block -rotate-2 px-3 py-0.5 font-mono text-[11px] font-black tracking-widest uppercase" style={{ background: MUSTARD }}>{e.period}</span>
                  <h3 className="mt-3 font-grotesk text-2xl font-black tracking-tight uppercase">{e.role}</h3>
                  <p className="font-medium opacity-65">{e.org}</p>
                  <ul className="mt-3 space-y-2">
                    {splitLines(e.bullets).map((b) => (
                      <li key={b} className="flex gap-2.5 leading-relaxed">
                        <span className="font-black" style={{ color: RED }}>✂</span> {b}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="space-y-8">
            {data.education.map((e) => (
              <Reveal key={e.id}>
                <article className="relative rotate-[0.8deg] p-6 transition duration-500 hover:rotate-0" style={{ background: PAPER2, clipPath: TORN, boxShadow: SHADOW }}>
                  <span className="inline-block rotate-[1.5deg] px-3 py-0.5 font-mono text-[11px] font-black tracking-widest text-white uppercase" style={{ background: GREEN }}>{e.period}</span>
                  <h3 className="mt-3 font-grotesk text-2xl font-black tracking-tight uppercase">{e.degree}</h3>
                  <p className="font-medium opacity-65">{e.school}</p>
                  <ul className="mt-3 space-y-2">
                    {splitLines(e.bullets).map((b) => (
                      <li key={b} className="flex gap-2.5 leading-relaxed">
                        <span className="font-black" style={{ color: COBALT }}>✂</span> {b}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <article className="relative -rotate-[0.5deg] p-6 transition duration-500 hover:rotate-0" style={{ background: PAPER2, clipPath: TORN, boxShadow: SHADOW }}>
              <Tape className="-top-3.5 left-8 -rotate-[6deg]" color="rgba(23,58,143,0.45)" />
              <h3 className="font-grotesk text-2xl font-black tracking-tight uppercase">Stamps &amp; seals</h3>
              <div className="mt-5 space-y-5">
                {data.certifications.map((c, i) => (
                  <div key={c.id} className="border-l-4 pl-4" style={{ borderColor: COLORS[i % COLORS.length] }}>
                    <p className="font-black">{c.name}</p>
                    <p className="text-sm font-medium opacity-60">{[c.issuer, c.period].filter(Boolean).join(" · ")}</p>
                    {c.description && <p className="mt-0.5 leading-relaxed opacity-85">{c.description}</p>}
                  </div>
                ))}
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      <DesignPreviewStrip data={data} />

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-[1180px] scroll-mt-20 px-5 pt-11 pb-2 sm:px-8 sm:pt-16">
        <Reveal>
          <Kicker>( 05 ) — <em className="not-italic" style={{ color: MUSTARD }}>Contact</em></Kicker>
        </Reveal>
        <div className="relative mt-8 grid gap-12 p-7 sm:p-12 lg:grid-cols-2" style={{ background: PAPER2, clipPath: TORN, boxShadow: SHADOW }}>
          <Tape className="-top-3.5 left-1/2 -translate-x-1/2 -rotate-3" color="rgba(217,56,30,0.55)" />
          <div className="min-w-0">
            <h2 className="font-grotesk text-[clamp(2.5rem,8vw,4.5rem)] leading-[0.92] font-black tracking-tight uppercase">
              Send a
              <span className="block -rotate-[1.5deg] font-serif normal-case italic" style={{ color: RED }}>letter!</span>
            </h2>
            <a href={`mailto:${s.email}`} className="mt-6 inline-block max-w-full -rotate-1 px-4 py-2 font-black break-all shadow-[4px_4px_0_rgba(23,21,18,0.85)] transition hover:rotate-0" style={{ background: MUSTARD }}>
              {s.email}
            </a>
            <SocialLinks data={data} className="mt-8 font-black" />
            <div>
              <CvButton data={data} className="mt-6 inline-flex min-h-[48px] -rotate-1 items-center border-2 border-[#171512] bg-[#e8a812] px-7 py-3 font-extrabold tracking-wide uppercase shadow-[5px_5px_0_rgba(23,21,18,0.85)] transition hover:-translate-y-[3px] hover:rotate-0" />
            </div>
          </div>
          <ContactForm
            inputClass="w-full border-2 border-[rgba(23,21,18,0.3)] bg-[#fbf6e9] px-4 py-3 placeholder:italic placeholder:text-[rgba(23,21,18,0.4)] outline-none focus:border-[#d9381e]"
            buttonClass="min-h-[48px] -rotate-1 bg-[#d9381e] px-8 py-3 font-extrabold tracking-wide text-white uppercase shadow-[5px_5px_0_rgba(23,21,18,0.85)] transition hover:rotate-0 disabled:opacity-50"
            labelClass="mb-1.5 block font-mono text-[11px] font-black tracking-[0.25em] uppercase opacity-70"
          />
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-3 py-8 font-mono text-xs font-bold tracking-[0.2em] uppercase opacity-70">
          <span>© {new Date().getFullYear()} {s.name} — {settingText(data, "footerText", "Systems, not screens")}</span>
          <a href="#top" className="transition hover:opacity-60">Back to top ↑</a>
        </footer>
      </section>
    </main>
  );
}
