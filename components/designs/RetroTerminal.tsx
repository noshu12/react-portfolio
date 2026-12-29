"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteData } from "@/lib/types";
import { getFields, nameParts, numberWord, marqueeWords, settingText } from "@/lib/site-dynamic";
import { splitLines, splitList } from "@/lib/types";
import { ContactForm, CvButton, DesignPreviewStrip, HoverMedia, MobileNav, PortraitImage, ProjectLinks, ProjectTitleLink, Reveal, SocialLinks, StatsRow } from "./shared";

const GREEN = "#33ff66";
const BRIGHT = "#7dffab";
const DIM = "#6fae82";
const FAINT = "#5f9a76";
const AMBER = "#ffb000";
const LINE = "rgba(51,255,102,0.22)";
const PANEL = "linear-gradient(180deg,#061b10,#04140b)";
const NAV: [string, string][] = [
  ["./fields", "#fields"],
  ["./work", "#work"],
  ["./about", "#about"],
  ["./skills", "#skills"],
  ["./experience", "#experience"],
  ["./contact", "#contact"],
];

function Prompt({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm break-words sm:text-base">
      <span className="font-bold" style={{ color: BRIGHT }}>noushad@portfolio</span>
      <span style={{ color: AMBER }}>:~</span>
      <span style={{ color: GREEN }}>$</span> <span className="text-[#c9f5d6]">{children}</span>
    </p>
  );
}

function WindowBar({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 border-b px-4 py-2.5 text-xs" style={{ borderColor: "rgba(51,255,102,0.12)", background: "rgba(0,0,0,0.28)", color: DIM }}>
      <span className="h-[11px] w-[11px] shrink-0 rounded-full bg-[#ff5f57]/80" aria-hidden="true" />
      <span className="h-[11px] w-[11px] shrink-0 rounded-full bg-[#febc2e]/80" aria-hidden="true" />
      <span className="h-[11px] w-[11px] shrink-0 rounded-full bg-[#28c840]/80" aria-hidden="true" />
      <span className="ml-2 truncate">{title}</span>
    </div>
  );
}

/** Matrix code rain, hero only (preview behaviour): pauses off-screen,
 *  disabled for reduced motion. */
function CodeRain() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const glyphs = "01<>/\\{}[]();:=+*#$ABCDEFabcdef";
    const fontSize = 15;
    let cols: { x: number; y: number; speed: number }[] = [];
    let raf: number | null = null;
    let visible = true;
    const size = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.offsetWidth;
      canvas.height = parent.offsetHeight;
      const count = Math.floor(canvas.width / (fontSize + 7));
      cols = Array.from({ length: count }, (_, i) => ({
        x: i * (fontSize + 7) + 4,
        y: Math.random() * canvas.height,
        speed: 0.55 + Math.random() * 1.15,
      }));
      ctx.fillStyle = "#020604";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    const draw = () => {
      ctx.fillStyle = "rgba(2,6,4,0.14)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${fontSize}px monospace`;
      for (const c of cols) {
        ctx.fillStyle = Math.random() > 0.94 ? "#b6ffd0" : "#1fbf52";
        ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], c.x, c.y);
        c.y += fontSize * c.speed;
        if (c.y > canvas.height && Math.random() > 0.965) c.y = -fontSize * Math.random() * 12;
      }
      if (visible) raf = requestAnimationFrame(draw);
    };
    size();
    raf = requestAnimationFrame(draw);
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => { clearTimeout(timer); timer = setTimeout(size, 180); };
    window.addEventListener("resize", onResize);
    const io = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible && raf === null) raf = requestAnimationFrame(draw);
      if (!visible && raf !== null) { cancelAnimationFrame(raf); raf = null; }
    });
    if (canvas.parentElement) io.observe(canvas.parentElement);
    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      clearTimeout(timer);
      io.disconnect();
    };
  }, []);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.13]"
      style={{ maskImage: "linear-gradient(180deg,#000 55%,transparent 98%)", WebkitMaskImage: "linear-gradient(180deg,#000 55%,transparent 98%)" }}
    />
  );
}

/** Working mini-terminal (preview): real commands, data-driven answers. */
function MiniTerminal({ data }: { data: SiteData }) {
  const s = data.settings;
  const fields = getFields(data);
  const [lines, setLines] = useState<string[]>([
    "Welcome to noushadOS. Type help to see what this terminal can do.",
  ]);
  const [value, setValue] = useState("");
  const outRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = outRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const go = (id: string) =>
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });

  function run(raw: string) {
    const cmd = raw.trim().toLowerCase();
    const echo = `noushad@portfolio:~$ ${cmd}`;
    if (!cmd) { setLines((l) => [...l, echo]); return; }
    const base = cmd.split(/\s+/)[0].replace(/^\.\//, "");
    let reply: string | null = null;
    switch (base) {
      case "help":
        reply = "available commands: whoami · fields · work · about · skills · experience · contact · cv · github · email · ls · clear";
        break;
      case "whoami":
        reply = `${s.name} — ${fields.map((f) => f.name).join(" / ")}. ${s.tagline}`;
        break;
      case "ls":
        reply = `fields/  work/  about.txt  skills/  experience.log  contact/  ${data.featured.map((p) => p.slug).join("/  ")}`;
        break;
      case "fields": reply = "opening ~/fields …"; go("fields"); break;
      case "work": case "projects":
        reply = `opening ~/work — ${data.featured.length} selected builds: ${data.featured.map((p) => p.title).join(" · ")}`;
        go("work"); break;
      case "about": reply = "opening ~/about.txt …"; go("about"); break;
      case "skills":
        reply = data.skillCategories.map((c) => `${c.name}: ${splitList(c.skills).join(", ")}`).join("  |  ");
        go("skills"); break;
      case "experience": case "exp": reply = "running git log career …"; go("experience"); break;
      case "contact": case "hire": reply = "opening contact — connection ready."; go("contact"); break;
      case "cv": case "resume": {
        reply = "downloading CV …";
        const a = document.createElement("a");
        a.href = s.cvUrl || "/api/cv";
        a.download = "";
        document.body.appendChild(a); a.click(); a.remove();
        break;
      }
      case "github":
        if (s.github) { reply = `opening ${s.github} …`; window.open(s.github, "_blank", "noopener"); }
        else reply = "github: not set";
        break;
      case "email": reply = `email: ${s.email}`; break;
      case "sudo": reply = "permission granted. Redirecting to contact — good decision."; go("contact"); break;
      case "exit": reply = "nice try — this portfolio does not exit. Type contact instead."; break;
      case "clear": setLines([]); return;
      default: reply = `bash: ${base}: command not found — type help`;
    }
    setLines((l) => [...l.slice(-40), echo, ...(reply ? [reply] : [])]);
  }

  return (
    <div className="overflow-hidden rounded-[10px] border shadow-[0_24px_60px_rgba(0,0,0,0.55)]" style={{ borderColor: LINE, background: PANEL }}>
      <WindowBar title="bash — try it, it works" />
      <div className="px-4 py-4 sm:px-5">
        <div ref={outRef} className="max-h-[190px] overflow-y-auto pr-1 text-[13.5px] leading-[1.75] break-words" style={{ color: DIM }} aria-live="polite">
          {lines.map((l, i) => (
            <div key={i} className={l.startsWith("noushad@portfolio") ? "text-[#c9f5d6]" : undefined}>{l}</div>
          ))}
        </div>
        <form
          className="mt-3 flex items-center gap-2 border-t border-dashed pt-3"
          style={{ borderColor: "rgba(51,255,102,0.12)" }}
          onSubmit={(e) => { e.preventDefault(); run(value); setValue(""); }}
        >
          <label htmlFor="rt-term-input" className="shrink-0 text-sm font-bold" style={{ color: GREEN }}>
            noushad@portfolio:~$
          </label>
          <input
            id="rt-term-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="type help…"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent px-1 py-2 text-[15px] outline-none placeholder:text-[#6fae82]"
            style={{ color: BRIGHT, caretColor: GREEN }}
          />
          <button type="submit" className="shrink-0 border px-3 py-1.5 text-xs font-bold uppercase transition hover:bg-[#33ff66] hover:text-[#02120a]" style={{ borderColor: LINE, color: GREEN }}>
            run
          </button>
        </form>
        <p className="mt-2 flex flex-wrap items-center gap-x-1 text-xs" style={{ color: FAINT }}>
          quick:
          {["help", "work", "about", "cv", "contact"].map((c) => (
            <button key={c} type="button" onClick={() => run(c)} className="px-1.5 py-1.5 transition hover:text-[#7dffab] hover:underline hover:underline-offset-4" style={{ color: DIM }}>
              {c}
            </button>
          ))}
        </p>
      </div>
    </div>
  );
}

export default function RetroTerminal({ data }: { data: SiteData; entryKey?: number }) {
  const s = data.settings;
  const fields = getFields(data);
  const nm = nameParts(data);
  const role = fields.map((f) => f.name).join(" / ");
  const [typed, setTyped] = useState("");
  const [clock, setClock] = useState("--:--:--");

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const p = (n: number) => String(n).padStart(2, "0");
      setClock(`${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setTyped(role); return; }
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      i += 1;
      setTyped(role.slice(0, i));
      if (i < role.length) timer = setTimeout(step, 34 + Math.random() * 46);
    };
    timer = setTimeout(step, 900);
    return () => clearTimeout(timer);
  }, [role]);

  const marquee = marqueeWords(data);

  return (
    <main className="relative overflow-x-clip bg-[#020604] font-mono text-[#c9f5d6]">
      {/* CRT layers */}
      <div className="pointer-events-none fixed inset-0 z-[60] opacity-55 mix-blend-multiply" style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0 1px, transparent 1px 3px)" }} aria-hidden="true" />
      <div className="pointer-events-none fixed inset-0 z-[59]" style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,0.5) 100%)" }} aria-hidden="true" />
      <div className="scanline-beam z-[58]" aria-hidden="true" />

      {/* tmux-style status bar */}
      <header className="sticky top-0 z-50 flex min-h-[52px] items-center gap-3 border-b px-4 backdrop-blur-md sm:px-5" style={{ borderColor: LINE, background: "rgba(2,10,6,0.88)" }}>
        <a href="#top" className="min-w-0 truncate text-[13px] font-bold whitespace-nowrap" style={{ color: GREEN, textShadow: "0 0 14px rgba(51,255,102,0.45)" }}>
          noushad<span className="font-normal" style={{ color: DIM }}>@portfolio:~/</span>
        </a>
        <nav className="ml-auto hidden items-center gap-1 text-[13px] md:flex" aria-label="Sections">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} className="rounded-md px-2.5 py-2 transition hover:bg-[#33ff66] hover:text-[#02120a]" style={{ color: DIM }}>
              {label}
            </a>
          ))}
        </nav>
        <span className="ml-auto flex items-center gap-2 text-[13px] whitespace-nowrap md:ml-3" style={{ color: GREEN }}>
          <span className="animate-pulse-dot h-2 w-2 rounded-full shadow-[0_0_10px_#33ff66]" style={{ background: GREEN }} aria-hidden="true" />
          ONLINE
          <span className="hidden tabular-nums sm:inline" style={{ color: FAINT }}>{clock}</span>
        </span>
        <MobileNav
          links={NAV}
          buttonClassName="border px-3 py-1.5 text-xs font-bold uppercase text-[#33ff66] md:hidden"
          panelClassName="border border-[#33ff66]/30 bg-[#04140b] text-[#c9f5d6] shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
        />
      </header>

      <div id="top" className="relative mx-auto max-w-[1180px] px-4 sm:px-6">
        {/* Hero */}
        <section className="relative pt-8 pb-8 sm:pt-12">
          <CodeRain />
          <div className="relative">
            <div className="mb-6 min-h-[5.2em] text-[13.5px] leading-[1.75]" style={{ color: DIM }} aria-hidden="true">
              {[
                "phosphor display ....... ready",
                `profile loaded ......... ${s.name.toLowerCase().replace(/\s+/g, ".")}`,
                `fields mounted ......... ${fields.map((f) => f.name.toLowerCase()).join(" / ")}`,
              ].map((l, i) => (
                <div key={l} className={`fade-up ${i === 1 ? "d1" : i === 2 ? "d2" : ""} break-words`}>
                  [<span style={{ color: GREEN }}> OK </span>] {l}
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-8 min-[641px]:grid min-[641px]:grid-cols-[1.55fr_1fr] min-[641px]:items-center min-[641px]:gap-8 md:gap-11">
              <div className="min-w-0 max-[641px]:contents">
                <Prompt>whoami</Prompt>
                <h1 className="mt-3 leading-[1.02] max-[641px]:order-2 font-extrabold tracking-[-0.015em] uppercase" style={{ color: BRIGHT, textShadow: "0 0 14px rgba(51,255,102,0.45), 0 0 42px rgba(51,255,102,0.16)" }}>
                  <span className="hero-line"><span className="text-[clamp(2.375rem,9vw,6rem)]"><span style={{ color: GREEN }}>&gt;</span> {nm.first}</span></span>
                  <span className="hero-line d1"><span className="text-[clamp(2.375rem,9vw,6rem)]">{nm.rest}<span className="blink-caret ml-2 inline-block h-[0.72em] w-[0.34em] align-[-0.06em] shadow-[0_0_12px_rgba(51,255,102,0.8)]" style={{ background: GREEN }} aria-hidden="true" /></span></span>
                </h1>
                <p className="fade-up d2 mt-5 min-h-[1.7em] max-[641px]:order-4 text-[clamp(1rem,2.6vw,1.45rem)] font-bold text-[#c9f5d6]" aria-label={role}>
                  <span style={{ color: GREEN }}>&gt;</span>{" "}
                  {typed.split("/").map((part, i, arr) => (
                    <span key={i}>{part}{i < arr.length - 1 && <span style={{ color: AMBER }}>/</span>}</span>
                  ))}
                  <span className="blink-caret ml-1 inline-block h-[1em] w-[0.55em] align-[-0.14em]" style={{ background: GREEN }} aria-hidden="true" />
                </p>
                <p className="fade-up d3 mt-4 max-w-[56ch] max-[641px]:order-5 leading-relaxed" style={{ color: DIM }}>{s.heroIntro}</p>
                <div className="fade-up d3 mt-8 flex flex-wrap gap-3.5 max-[641px]:order-6">
                  <a href="#work" className="inline-flex min-h-[48px] items-center rounded-lg border px-6 py-3 font-bold transition hover:-translate-y-0.5 hover:bg-[#7dffab] hover:shadow-[0_0_36px_rgba(51,255,102,0.55)]" style={{ borderColor: GREEN, background: GREEN, color: "#02120a", boxShadow: "0 0 24px rgba(51,255,102,0.35)" }}>
                    ./view_work ↓
                  </a>
                  <CvButton data={data} label="download_cv.pdf" className="inline-flex min-h-[48px] items-center rounded-lg border border-[#33ff66] bg-[rgba(51,255,102,0.05)] px-6 py-3 font-bold text-[#7dffab] transition hover:-translate-y-0.5 hover:bg-[rgba(51,255,102,0.14)]" />
                </div>
                <p className="mt-6 flex flex-wrap gap-x-6 max-[641px]:order-7 gap-y-2 text-[13px]" style={{ color: FAINT }}>
                  <span>status: <b style={{ color: GREEN }}>{s.availability}</b></span>
                  <span>shell: <b style={{ color: GREEN }}>build / test / ship</b></span>
                  <span>designs loaded: <b style={{ color: GREEN }}>7</b></span>
                </p>
              </div>

              <figure className="pop-in relative mx-auto max-[641px]:order-3 w-full max-w-[225px] min-[641px]:max-w-none" style={{ animationDelay: "0.25s" }}>
                <div className="overflow-hidden rounded-[10px] border shadow-[0_24px_60px_rgba(0,0,0,0.55)]" style={{ borderColor: LINE, background: PANEL }}>
                  <WindowBar title="noushad.jpg — image viewer" />
                  <div className="relative overflow-hidden">
                    <PortraitImage
                      src={s.photoUrl || "/noushad.jpg"}
                      alt={s.name}
                      priority
                      className="aspect-[3/3.4] w-full object-cover object-[50%_15%]"
                      style={{ filter: "grayscale(1) contrast(1.14) brightness(0.82) sepia(1) hue-rotate(72deg) saturate(2)" }}
                    />
                    <span className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 1px, transparent 1px 3px), linear-gradient(180deg, transparent 62%, rgba(2,18,10,0.72))" }} />
                  </div>
                  <figcaption className="flex flex-wrap justify-between gap-2 border-t px-4 py-3 text-xs" style={{ borderColor: "rgba(51,255,102,0.12)", background: "rgba(0,0,0,0.3)", color: DIM }}>
                    <span>$ render --phosphor noushad.jpg</span>
                    <span style={{ color: GREEN }}>[ OK ]</span>
                  </figcaption>
                </div>
              </figure>
            </div>

            <div className="fade-up d3 relative mt-12">
              <MiniTerminal data={data} />
            </div>

            <section aria-label="Proof in numbers" className="relative mt-14">
              <StatsRow data={data}
                className="overflow-hidden rounded-[10px] border"
                itemClassName="border-[rgba(51,255,102,0.12)] p-4 odd:border-r max-md:[&:nth-child(-n+2)]:border-b md:border-r md:last:border-r-0 sm:p-6"
                numberClassName="text-[clamp(1.75rem,4.6vw,3.25rem)] leading-none font-extrabold text-[#7dffab] [text-shadow:0_0_14px_rgba(51,255,102,0.45)] tabular-nums"
                labelClassName="mt-2.5 text-[13px] text-[#6fae82] before:content-['//_'] before:text-[#5f9a76]"
                subClassName="mt-0.5 text-[11px] text-[#5f9a76]"
              />
            </section>
          </div>
        </section>

        {/* Marquee */}
        <div className="relative -mx-4 overflow-hidden border-y border-dashed py-3 sm:-mx-6" style={{ borderColor: LINE }} aria-hidden="true">
          <div className="animate-marquee flex w-max gap-10 text-sm font-bold tracking-[0.25em] whitespace-nowrap uppercase">
            {[...marquee, ...marquee].map((m, i) => (
              <span key={i} style={{ color: i % 2 ? DIM : GREEN }}>{m} <span style={{ color: AMBER }}>✦</span></span>
            ))}
          </div>
        </div>

        {/* Fields */}
        <section id="fields" className="scroll-mt-20 pt-11 sm:pt-16">
          <Prompt>ls ~/fields <span style={{ color: FAINT }}># {numberWord(fields.length).toLowerCase()} fields, one builder</span></Prompt>
          <h2 className="mt-3 text-[clamp(1.75rem,5.2vw,3.25rem)] leading-[1.12] font-extrabold" style={{ color: BRIGHT, textShadow: "0 0 14px rgba(51,255,102,0.45)" }}>
            <span style={{ color: FAINT, textShadow: "none" }}>##</span> Where the three meet
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {fields.map((f, i) => (
              <Reveal key={f.name} delay={i * 80}>
                <article className="h-full overflow-hidden rounded-[10px] border transition duration-300 hover:-translate-y-[5px] hover:border-[rgba(51,255,102,0.5)] hover:shadow-[0_26px_54px_rgba(0,0,0,0.6),0_0_34px_rgba(51,255,102,0.12)]" style={{ borderColor: LINE, background: PANEL }}>
                  <WindowBar title={`~/fields/${f.name.toLowerCase().replace(/\s+/g, "-")}.txt`} />
                  <div className="p-6">
                    <p className="text-[13px] font-bold" style={{ color: AMBER }}>/ 0{i + 1}</p>
                    <h3 className="mt-1 text-[22px] font-bold" style={{ color: BRIGHT }}>{f.name}</h3>
                    <p className="mt-2.5 text-[14.5px] leading-relaxed" style={{ color: DIM }}>{f.blurb}</p>
                    <ul className="mt-4 text-sm">
                      {f.points.map((pt) => (
                        <li key={pt} className="border-t border-dashed py-2 pl-5 -indent-5" style={{ borderColor: "rgba(51,255,102,0.12)" }}>
                          <span style={{ color: GREEN }}>&gt;</span> {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Work */}
        <section id="work" className="scroll-mt-20 pt-11 sm:pt-16">
          <Prompt>ls -la ~/work --selected <span style={{ color: FAINT }}># hover a project to reveal it</span></Prompt>
          <h2 className="mt-3 text-[clamp(1.75rem,5.2vw,3.25rem)] leading-[1.12] font-extrabold" style={{ color: BRIGHT, textShadow: "0 0 14px rgba(51,255,102,0.45)" }}>
            <span style={{ color: FAINT, textShadow: "none" }}>##</span> Proof, not promises
          </h2>
          <div className="mx-auto mt-8 max-w-[1000px] space-y-5">
            {data.featured.map((p, i) => (
              <Reveal key={p.id}>
                <article
                  className="group relative grid gap-4 overflow-hidden rounded-[10px] border p-4 transition duration-300 hover:-translate-y-1 hover:border-[rgba(51,255,102,0.5)] hover:shadow-[0_26px_54px_rgba(0,0,0,0.6),0_0_34px_rgba(51,255,102,0.14)] sm:p-6 lg:grid-cols-[440px_minmax(0,1fr)]"
                  style={{ borderColor: LINE, background: PANEL }}
                >
                  <HoverMedia project={p} dark accent={GREEN} label="hover — live visual" className="h-[150px] w-full rounded-md border border-[rgba(51,255,102,0.25)] sm:h-[220px] lg:h-[260px]" />
                  <div className="flex min-w-0 flex-col">
                    <p className="text-xs break-words" style={{ color: DIM }}>
                      -rwxr-xr-x {String(i + 1).padStart(2, "0")} · <span style={{ color: AMBER }}>{p.category}</span> · ./{p.slug}
                    </p>
                    <h3 className="mt-2 text-[22px] leading-tight font-extrabold tracking-tight break-words uppercase sm:text-2xl" style={{ color: BRIGHT }}><ProjectTitleLink project={p} /></h3>
                    <p className="mt-2 text-[15px] leading-snug" style={{ color: DIM }}>{p.description}</p>
                    <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tech stack">
                      {splitList(p.techStack).map((t) => (
                        <li key={t} className="rounded-full border px-2.5 py-1 text-xs transition hover:bg-[#33ff66] hover:text-[#02120a]" style={{ borderColor: LINE, color: DIM, background: "rgba(51,255,102,0.04)" }}>{t}</li>
                      ))}
                    </ul>
                    <ProjectLinks project={p} github={s.github} className="mt-auto pt-4 font-bold text-[#7dffab]" />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          {data.archive.length > 0 && (
            <div className="mx-auto mt-10 max-w-[1000px]">
              <Prompt>ls ./more-builds</Prompt>
              <ul className="mt-5 space-y-2.5 text-sm sm:text-base">
                {data.archive.map((p) => (
                  <li key={p.id} className="relative flex flex-wrap gap-x-3">
                    <span style={{ color: GREEN }}>&gt;</span>
                    <span className="font-bold" style={{ color: BRIGHT }}><ProjectTitleLink project={p}>{p.slug}/</ProjectTitleLink></span>
                    <span style={{ color: DIM }}>— {p.description}</span>
                    <ProjectLinks project={p} github={s.github} className="w-full pl-6 text-sm font-bold text-[#7dffab]" />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* About + skills */}
        <section id="about" className="grid scroll-mt-20 gap-10 pt-11 sm:pt-16 lg:grid-cols-2">
          <Reveal>
            <Prompt>whoami --verbose</Prompt>
            <h2 className="mt-3 text-[28px] font-extrabold sm:text-4xl" style={{ color: BRIGHT }}><span style={{ color: FAINT }}>##</span> About me</h2>
            <p className="mt-5 text-lg leading-relaxed text-[#e2ffea]">{s.about}</p>
            <ul className="mt-6 space-y-3">
              {splitLines(s.aboutBullets ?? "").map((b) => (
                <li key={b} className="flex gap-3 leading-relaxed" style={{ color: DIM }}>
                  <span style={{ color: GREEN }}>*</span> {b}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100}>
            <div id="skills" className="scroll-mt-20">
              <Prompt>tree ~/skills <span style={{ color: FAINT }}># grouped by field</span></Prompt>
              <h2 className="mt-3 text-[28px] font-extrabold sm:text-4xl" style={{ color: BRIGHT }}><span style={{ color: FAINT }}>##</span> The toolbox</h2>
              <div className="mt-6 space-y-6">
                {data.skillCategories.map((cat) => (
                  <div key={cat.id} className="rounded-[10px] border p-5" style={{ borderColor: LINE, background: PANEL }}>
                    <h3 className="text-sm font-extrabold tracking-[0.2em] uppercase" style={{ color: GREEN }}>## {cat.name}</h3>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {splitList(cat.skills).map((sk) => (
                        <li key={sk} className="rounded-full border px-2.5 py-1 text-xs transition hover:bg-[#33ff66] hover:text-[#02120a]" style={{ borderColor: LINE, color: DIM, background: "rgba(51,255,102,0.04)" }}>{sk}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* Record */}
        <section id="record" className="scroll-mt-20 pt-11 sm:pt-16">
          <span id="experience" className="block scroll-mt-20" aria-hidden="true" />
          <Prompt>git log --graph --oneline career</Prompt>
          <h2 className="mt-3 text-[clamp(1.75rem,5.2vw,3.25rem)] leading-[1.12] font-extrabold" style={{ color: BRIGHT, textShadow: "0 0 14px rgba(51,255,102,0.45)" }}>
            <span style={{ color: FAINT, textShadow: "none" }}>##</span> Experience &amp; credentials
          </h2>
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div className="space-y-6">
              {data.experience.map((e) => (
                <Reveal key={e.id}>
                  <article className="rounded-[10px] border p-6" style={{ borderColor: LINE, background: PANEL }}>
                    <p className="text-xs tracking-widest uppercase" style={{ color: AMBER }}>[{e.period}]</p>
                    <h3 className="mt-1.5 text-xl font-extrabold uppercase" style={{ color: BRIGHT }}>{e.role}</h3>
                    <p style={{ color: DIM }}>{e.org}</p>
                    <ul className="mt-3 space-y-2 text-sm">
                      {splitLines(e.bullets).map((b) => (
                        <li key={b} className="flex gap-2.5 leading-relaxed" style={{ color: DIM }}>
                          <span style={{ color: GREEN }}>&gt;</span> {b}
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ))}
            </div>
            <div className="space-y-6">
              {data.education.map((e) => (
                <Reveal key={e.id}>
                  <article className="rounded-[10px] border p-6" style={{ borderColor: LINE, background: PANEL }}>
                    <p className="text-xs tracking-widest uppercase" style={{ color: AMBER }}>[{e.period}]</p>
                    <h3 className="mt-1.5 text-xl font-extrabold uppercase" style={{ color: BRIGHT }}>{e.degree}</h3>
                    <p style={{ color: DIM }}>{e.school}</p>
                    <ul className="mt-3 space-y-2 text-sm">
                      {splitLines(e.bullets).map((b) => (
                        <li key={b} className="flex gap-2.5 leading-relaxed" style={{ color: DIM }}>
                          <span style={{ color: GREEN }}>&gt;</span> {b}
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ))}
            </div>
            <div className="space-y-6">
              {data.certifications.map((c) => (
                <Reveal key={c.id}>
                  <article className="rounded-[10px] border p-6" style={{ borderColor: LINE, background: PANEL }}>
                    <h3 className="font-extrabold uppercase" style={{ color: BRIGHT }}>
                      <span style={{ color: GREEN }}>✓</span> {c.name}
                    </h3>
                    <p className="mt-1 text-sm" style={{ color: DIM }}>{[c.issuer, c.period].filter(Boolean).join(" · ")}</p>
                    {c.description && <p className="mt-1.5 text-sm leading-relaxed" style={{ color: DIM }}>{c.description}</p>}
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </div>

      <DesignPreviewStrip data={data} dark />

      {/* Contact */}
      <section id="contact" className="relative mx-auto max-w-[1180px] scroll-mt-20 px-4 pb-4 sm:px-6">
        <div className="border-t border-dashed pt-10 sm:pt-14" style={{ borderColor: LINE }}>
          <Prompt>./lets_talk <span style={{ color: FAINT }}># connection open</span></Prompt>
          <div className="mt-8 grid gap-12 lg:grid-cols-2">
            <div className="min-w-0">
              <h2 className="text-[clamp(2.5rem,9vw,4.5rem)] leading-[0.95] font-extrabold tracking-tight uppercase" style={{ color: BRIGHT, textShadow: "0 0 14px rgba(51,255,102,0.45), 0 0 42px rgba(51,255,102,0.16)" }}>
                Let&apos;s
                <span className="block">talk<span className="blink-caret ml-2 inline-block h-[0.72em] w-[0.34em] align-[-0.06em]" style={{ background: GREEN }} aria-hidden="true" /></span>
              </h2>
              <a href={`mailto:${s.email}`} className="mt-6 inline-block max-w-full text-base break-all underline underline-offset-8 hover:opacity-75 sm:text-lg" style={{ color: BRIGHT }}>
                {s.email}
              </a>
              <SocialLinks data={data} className="mt-8 text-sm tracking-widest uppercase" />
              <div>
                <CvButton data={data} label="./download-cv.pdf" className="mt-6 inline-flex min-h-[48px] items-center rounded-lg border border-[#33ff66] px-6 py-3 font-bold text-[#33ff66] uppercase transition hover:-translate-y-0.5 hover:bg-[#33ff66] hover:text-[#02120a]" />
              </div>
            </div>
            <ContactForm
              inputClass="w-full rounded-lg border border-[rgba(51,255,102,0.35)] bg-[#04140b] px-4 py-3 font-mono text-[#e2ffea] placeholder:text-[#6fae82] outline-none focus:border-[#33ff66]"
              buttonClass="min-h-[48px] rounded-lg border border-[#33ff66] bg-[#33ff66] px-8 py-3 font-mono font-extrabold text-[#02120a] uppercase transition hover:bg-transparent hover:text-[#33ff66] disabled:opacity-50"
              labelClass="mb-1.5 block font-mono text-xs tracking-[0.25em] uppercase text-[#6fae82]"
            />
          </div>
          <footer className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-dashed pt-6 text-xs" style={{ borderColor: LINE, color: FAINT }}>
            <span>exit 0 — © {new Date().getFullYear()} {s.name} · {settingText(data, "footerText", "Systems, not screens")}</span>
            <a href="#top" className="transition hover:text-[#7dffab]">back_to_top ↑</a>
          </footer>
        </div>
      </section>
    </main>
  );
}
