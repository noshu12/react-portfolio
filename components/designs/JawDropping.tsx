"use client";
/** Design 7 Cinematic Navy — 1:1 port of approved jaw-dropping preview,
 * fixed dark navy, backend data, entry replays on switching into it. */
import { useEffect, useRef, useState } from "react";
import type { SiteData } from "@/lib/types";
import { splitLines, splitList } from "@/lib/types";
import { ContactForm, CvButton, DesignPreviewStrip, FIELD_INFO, HoverMedia, PortraitImage, ProjectLinks, ProjectTitleLink, STATS } from "./shared";

const ROLES = ["Full-Stack Developer", "Blockchain Developer", "Data Engineer", "System Builder"];
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&@$";
const MARQUEE = ["Blockchain", "Full-Stack", "Data Engineering", "21 Contracts", "152 Tests", "Live CCIP Bridge", "Escrow Systems", "Satellite Data"];

function SplitWord({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`split ${className}`} aria-label={text}>
      {text.split("").map((ch, i) => (
        <span key={i} className="letter" style={{ display: "inline-block" }} aria-hidden="true">{ch}</span>
      ))}
    </span>
  );
}

function Counter({ value, run }: { value: number; run: boolean }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(value); return; }
    let raf = 0; let t0: number | null = null;
    const step = (ts: number) => {
      if (!t0) t0 = ts;
      const p = Math.max(0, Math.min(1, (ts - t0) / 650));
      setShown(Math.max(0, Math.round(value * (1 - Math.pow(1 - p, 3)))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, value]);
  return <>{shown}</>;
}

export default function JawDropping({ data, entryKey = 0 }: { data: SiteData; entryKey?: number }) {
  const s = data.settings;
  const rootRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorLabelRef = useRef<HTMLSpanElement>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const workScrollRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const nowRef = useRef<HTMLElement>(null);
  const [loaderGone, setLoaderGone] = useState(false);
  const [countersRun, setCountersRun] = useState(false);
  const [role, setRole] = useState(ROLES[0]);
  const [openField, setOpenField] = useState(0);
  const [copied, setCopied] = useState(false);
  const fieldBodyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const aboutBullets = splitLines(s.aboutBullets || "");
  const statement = s.about || "";

  useEffect(() => {
    const root = rootRef.current;
    setLoaderGone(false); setCountersRun(false);
    if (countRef.current) countRef.current.textContent = "0";
    if (barRef.current) barRef.current.style.width = "0%";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLoaderGone(true); setCountersRun(true); return;
    }
    root?.classList.add("cine-anim");
    let cancelled = false; let raf = 0;
    const loaderEl = loaderRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const heroIn = async () => {
      const gsap = (await import("gsap")).default;
      if (cancelled || !root) return;
      gsap.fromTo(root.querySelectorAll(".letter"), { yPercent: 115, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 1.05, ease: "power4.out", stagger: 0.045 });
      gsap.fromTo(root.querySelector(".hero-photo"), { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 1.1, ease: "power4.out", delay: 0.35, clearProps: "transform" });
      gsap.fromTo(root.querySelectorAll(".hero-meta, .hero-sub, .hero-stats"), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.45 });
      setCountersRun(true);
    };
    const finishLoad = async () => {
      document.body.style.overflow = prevOverflow;
      const gsap = (await import("gsap")).default;
      if (cancelled) return;
      if (loaderRef.current) {
        gsap.to(loaderRef.current, { yPercent: -100, duration: 0.9, ease: "power4.inOut", delay: 0.15,
          onComplete: () => { if (!cancelled) { setLoaderGone(true); void heroIn(); } } });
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
      if (p < 1) raf = requestAnimationFrame(tick); else void finishLoad();
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true; cancelAnimationFrame(raf); document.body.style.overflow = prevOverflow;
      // Kill any in-flight entry tweens so GSAP never writes to nodes
      // React is unmounting (switching away mid-loader).
      void import("gsap").then(({ default: gsap }) => {
        if (loaderEl) gsap.killTweensOf(loaderEl);
        if (root) gsap.killTweensOf(root.querySelectorAll(".letter, .hero-photo, .hero-meta, .hero-sub, .hero-stats"));
      }).catch(() => {});
    };
  }, [entryKey]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx: { revert: () => void } | undefined; let cancelled = false;
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled || !rootRef.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>(".cine-reveal").forEach((el) => {
          gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
        });
        gsap.to(".about-img", { yPercent: -9, ease: "none", scrollTrigger: { trigger: ".about-photo", start: "top bottom", end: "bottom top", scrub: true } });
        gsap.to(".hero-glow", { yPercent: 40, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      }, rootRef);
      if (document.fonts?.ready) void document.fonts.ready.then(() => { if (!cancelled) ScrollTrigger.refresh(); });
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ri = 0; let iv: ReturnType<typeof setInterval> | undefined;
    const scrambleTo = (text: string) => {
      let frame = 0;
      iv = setInterval(() => {
        frame++; let out = "";
        for (let i = 0; i < text.length; i++) out += i < frame / 2 || text[i] === " " ? text[i] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        setRole(out);
        if (frame / 2 >= text.length) { setRole(text); if (iv) clearInterval(iv); }
      }, 34);
    };
    const t = setInterval(() => { ri = (ri + 1) % ROLES.length; scrambleTo(ROLES[ri]); }, 3400);
    return () => { clearInterval(t); if (iv) clearInterval(iv); };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, mx = -9999, my = -9999, t = 0, raf = 0;
    const size = () => { const r = canvas.parentElement?.getBoundingClientRect(); if (!r) return; W = canvas.width = r.width; H = canvas.height = r.height; };
    size(); window.addEventListener("resize", size);
    const parent = canvas.parentElement;
    const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    const onLeave = () => { mx = my = -9999; };
    parent?.addEventListener("pointermove", onMove); parent?.addEventListener("pointerleave", onLeave);
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const lines = 26, gap = H / lines;
      for (let i = 0; i < lines; i++) {
        ctx.beginPath(); const baseY = gap * i + gap / 2;
        for (let x = 0; x <= W; x += 14) {
          const dx = x - mx, dy = baseY - my, dist = Math.sqrt(dx * dx + dy * dy);
          const push = Math.max(0, 1 - dist / 260) * 46;
          const y = baseY + Math.sin(x * 0.006 + t + i * 0.55) * 13 + Math.sin(x * 0.0022 - t * 0.7 + i * 0.2) * 18 - push * (dy > 0 ? 1 : -1) * 0.6;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        const hot = i % 6 === 0;
        ctx.strokeStyle = i % 12 === 0 ? "rgba(200,245,66,.42)" : hot ? "rgba(130,166,255,.5)" : "rgba(160,180,255,.10)";
        ctx.lineWidth = hot ? 1.4 : 1; ctx.stroke();
      }
      t += 0.012; if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); parent?.removeEventListener("pointermove", onMove); parent?.removeEventListener("pointerleave", onLeave); };
  }, []);

  useEffect(() => {
    const root = rootRef.current, cursor = cursorRef.current;
    if (!root || !window.matchMedia("(pointer: fine)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy, raf = 0;
    const onMove = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; };
    window.addEventListener("pointermove", onMove);
    const loop = () => { cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2; if (cursor) cursor.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`; raf = requestAnimationFrame(loop); };
    loop();
    const hoverables = root.querySelectorAll<HTMLElement>("a, button, [data-cursor]");
    const enter = (e: Event) => { const el = e.currentTarget as HTMLElement; cursor?.classList.add("big"); if (cursorLabelRef.current) cursorLabelRef.current.textContent = el.getAttribute("data-cursor") || ""; };
    const leave = () => { cursor?.classList.remove("big"); if (cursorLabelRef.current) cursorLabelRef.current.textContent = ""; };
    hoverables.forEach((el) => { el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave); });
    const magnets = reduced ? [] : Array.from(root.querySelectorAll<HTMLElement>(".magnetic"));
    const magMove = (e: PointerEvent) => { const el = e.currentTarget as HTMLElement; const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.28}px,${(e.clientY - r.top - r.height / 2) * 0.34}px)`; };
    const magLeave = (e: Event) => { (e.currentTarget as HTMLElement).style.transform = ""; };
    magnets.forEach((el) => { el.addEventListener("pointermove", magMove); el.addEventListener("pointerleave", magLeave); });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove);
      hoverables.forEach((el) => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); });
      magnets.forEach((el) => { el.removeEventListener("pointermove", magMove); el.removeEventListener("pointerleave", magLeave); }); };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (progressRef.current) progressRef.current.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
      const st = statementRef.current;
      if (st) {
        const words = st.querySelectorAll(".w"); const r = st.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
        const on = Math.floor(p * words.length);
        words.forEach((w, i) => w.classList.toggle("on", i < on));
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const wrap = workScrollRef.current, track = trackRef.current;
    if (!wrap || !track) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia("(min-width: 900px)");
    let dist = 0, ticking = false;
    const update = () => {
      ticking = false; if (!dist) return;
      const top = wrap.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, -top / dist));
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      if (fillRef.current) fillRef.current.style.width = `${p * 100}%`;
      if (nowRef.current) { const total = Math.max(1, data.featured.length); nowRef.current.textContent = `0${1 + Math.round(p * (total - 1))}`.slice(-2); }
    };
    const measure = () => {
      if (!wide.matches || reduced) { wrap.style.height = ""; track.style.transform = ""; dist = 0; return; }
      // offsetWidth = full track incl. side padding + gaps; cards are
      // flex:0 0 auto at a fixed width, so translate can never overlap them.
      dist = Math.max(0, track.offsetWidth - window.innerWidth);
      wrap.style.height = `${window.innerHeight + dist}px`; update();
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure); window.addEventListener("load", measure);
    if (document.fonts?.ready) void document.fonts.ready.then(measure);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(track);
    measure();
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", measure); window.removeEventListener("load", measure); ro?.disconnect(); };
  }, [data.featured.length]);

  useEffect(() => {
    const apply = () => fieldBodyRefs.current.forEach((body, i) => { if (body) body.style.maxHeight = i === openField ? `${body.scrollHeight}px` : "0px"; });
    apply(); window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [openField]);

  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(s.email || ""); } catch { /* email link still works */ }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  const hotWords = ["proof.", "blockchain,", "full-stack", "data"];

  return (
    <div ref={rootRef} className="cine">
      <div className="grain" aria-hidden="true" />
      <div ref={progressRef} className="progress" aria-hidden="true" />
      <div ref={cursorRef} className="cursor" aria-hidden="true"><span ref={cursorLabelRef} /></div>
      {!loaderGone && (
        <div ref={loaderRef} className="loader" aria-hidden="true">
          <div className="l-top"><span>Portfolio ©2026</span><span>Systems, not screens</span></div>
          <div className="l-name">Noushad<br />Alam<span>.</span></div>
          <div className="l-bottom">
            <div className="load-bar-wrap"><div ref={barRef} className="load-bar" /></div>
            <div ref={countRef} className="load-count">0</div>
          </div>
        </div>
      )}
      <nav className="cnav" aria-label="Main">
        <a className="logo" href="#top" aria-label="Noushad Alam — home">NA<i>.</i></a>
        <div className="nav-links">
          <a href="#fields">Fields</a><a href="#work">Work</a><a href="#about">About</a>
          <a href="#skills">Skills</a><a href="#experience">Experience</a>
          <a className="nav-cta" href="#contact">Let&apos;s Talk ↗</a>
        </div>
      </nav>
      <header className="hero" id="top">
        <canvas ref={canvasRef} className="waves" aria-hidden="true" />
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-meta">
            <span><span className="pulse" />{s.availability || "Open to opportunities"}</span>
            <span>Blockchain <span className="dot">×</span> Full-Stack <span className="dot">×</span> Data</span>
            <span>Portfolio — 2026</span>
          </div>
          <h1 aria-label="Noushad Alam">
            <span className="row row-name"><SplitWord text="Noushad" /></span>
            <span className="hero-photo" data-cursor="HELLO">
              <PortraitImage src={s.photoUrl || "/noushad.jpg"} alt="Portrait of Noushad Alam in a blue suit" priority sizes="(max-width: 640px) 210px, 360px" />
            </span>
            <span className="row row-alam"><SplitWord text="Alam" className="outline" /><span className="star" aria-hidden="true">✦</span></span>
          </h1>
          <div className="hero-sub">
            <div>
              <p className="role-line">Currently — <span className="role">{role}</span><span className="caret" aria-hidden="true">▌</span></p>
              <p>{s.heroIntro}</p>
            </div>
            <div className="hero-ctas">
              <a className="btn solid magnetic" href="#work">See the work ↓</a>
              <CvButton data={data} className="btn ghost magnetic" />
            </div>
          </div>
        </div>
        <div className="hero-stats">
          {STATS.map((st) => (
            <div key={st.label}>
              <div className="num"><Counter value={st.value} run={countersRun} /><i>{st.value === 21 ? "+" : st.value === 3 ? "×" : ""}</i></div>
              <div className="lbl">{st.label}</div>
            </div>
          ))}
        </div>
      </header>
      <div className="marquee-wrap" aria-hidden="true">
        <div className="marquee"><div className="marquee-track">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((w, i) => <span key={i}>{w} ✦</span>)}
        </div></div>
      </div>
      <main>
        <section id="fields" className="csec">
          <div className="sec-head cine-reveal">
            <div><p className="sec-tag">( 01 ) — What I do</p><h2>Three fields,<br /><span className="outline">one builder</span></h2></div>
            <p className="sec-note">Most developers pick one lane. My work sits where these three meet — the contract that holds the rules, the product people touch, and the data underneath it all. Tap a field to open it.</p>
          </div>
          {FIELD_INFO.map((f, i) => (
            <div key={f.name} className={`field ${openField === i ? "open" : ""}`}>
              <button type="button" className="field-btn" aria-expanded={openField === i} onClick={() => setOpenField(openField === i ? -1 : i)}>
                <span className="f-num">/ 0{i + 1}</span><span className="f-title">{f.name}</span><span className="f-plus" aria-hidden="true">+</span>
              </button>
              <div className="field-body" ref={(el) => { fieldBodyRefs.current[i] = el; }}>
                <div className="field-inner"><span /><p>{f.blurb}</p>
                  <ul className="bullets">{f.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                </div>
              </div>
            </div>
          ))}
        </section>
        <section id="work" className="work-wrap">
          <div ref={workScrollRef} className="work-scroll">
            <div className="work-stage">
              <div className="sec-head">
                <div><p className="sec-tag">( 02 ) — Selected work</p><h2>Proof, <span className="outline">not promises</span></h2></div>
                <p className="sec-note">Six builds, each with the proof behind it. <span className="scroll-hint">Keep scrolling — the work moves sideways →</span></p>
              </div>
              <div className="hscroll"><div ref={trackRef} className="htrack">
                {data.featured.map((p, i) => (
                  <article key={p.id} className="card group" data-cursor={`0${i + 1}`}>
                    <div className="ghost-num" aria-hidden="true">0{i + 1}</div>
                    <HoverMedia project={p} dark accent="#c8f542" className="aspect-[16/9] max-h-[155px] min-[641px]:max-h-[260px] w-full shrink-0 rounded-2xl" label="Live visual" />
                    <p className="c-tag">{p.category}</p>
                    <h3><ProjectTitleLink project={p} /></h3>
                    <p className="c-lead">{p.description}</p>
                    <div className="chips">{splitList(p.techStack).map((t) => <span key={t}>{t}</span>)}</div>
                    <ProjectLinks project={p} className="font-mono text-sm text-[#82a6ff]" />
                  </article>
                ))}
              </div></div>
              <div className="h-progress" aria-hidden="true">
                <span>← Scroll sideways →</span>
                <span className="h-track"><span ref={fillRef} className="h-fill" style={{ display: "block" }} /></span>
                <span className="h-count"><i ref={nowRef}>01</i> / 0{data.featured.length}</span>
              </div>
            </div>
          </div>
          <div className="archive cine-reveal">
            <h3>More builds — the archive</h3>
            {data.archive.map((p) => (
              <div key={p.id} className="arch-row">
                <span className="a-name"><ProjectTitleLink project={p} /></span><span className="a-kind">{p.category}</span>
                <ProjectLinks project={p} className="font-mono text-xs text-[#82a6ff]" />
              </div>
            ))}
          </div>
        </section>
        <section id="about" className="csec">
          <div className="sec-head cine-reveal">
            <div><p className="sec-tag">( 03 ) — About</p><h2>About <span className="outline">me</span></h2></div>
            <p className="sec-note">The short version — the work above is the proof.</p>
          </div>
          <div className="about-grid">
            <div className="about-photo cine-reveal" data-cursor="YE BHI MAIN">
              <PortraitImage className="about-img" src={s.photoUrl || "/noushad.jpg"} alt="Portrait of Noushad Alam" sizes="(max-width: 900px) 460px, 520px" />
              <span className="badge"><i>●</i> Ye bhi main hun</span>
            </div>
            <div>
              <p ref={statementRef} className="statement">
                {statement.split(" ").map((w, i) => <span key={i} className={`w ${hotWords.includes(w.toLowerCase()) ? "hot" : ""}`}>{w} </span>)}
              </p>
              <div className="about-facts cine-reveal">
                {aboutBullets.map((b, i) => (
                  <div key={i} className="fact"><span className="k">0{i + 1}</span><p>{b}</p></div>
                ))}
              </div>
              <div className="hero-ctas cine-reveal" style={{ justifyContent: "flex-start", marginTop: 34 }}>
                <CvButton data={data} className="btn solid magnetic" />
                <a className="btn ghost magnetic" href="#contact">Let&apos;s Talk</a>
              </div>
            </div>
          </div>
        </section>
        <section id="skills" className="csec">
          <div className="sec-head cine-reveal">
            <div><p className="sec-tag">( 04 ) — Skills</p><h2>The <span className="outline">toolbox</span></h2></div>
            <p className="sec-note">Grouped by field, so a recruiter finds their keywords in seconds. No percentage bars — the projects above are the measure.</p>
          </div>
          <div className="skills-grid">
            {data.skillCategories.map((cat, i) => (
              <div key={cat.id} className="skill-col cine-reveal">
                <span className="s-num">0{i + 1}</span><h3>{cat.name}</h3>
                <ul>{splitList(cat.skills).map((sk) => <li key={sk}>{sk}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>
        <section id="experience" className="csec">
          <div className="sec-head cine-reveal">
            <div><p className="sec-tag">( 05 ) — Experience</p><h2>Experience &amp;<br /><span className="outline">credentials</span></h2></div>
            <p className="sec-note">Where the work happened, and the credentials behind it.</p>
          </div>
          <div className="exp-grid">
            <div className="timeline cine-reveal">
              {data.experience.map((e) => (
                <div key={e.id} className="t-item"><p className="when">{e.period}</p>
                  <h3>{e.role} — {e.org}</h3>
                  <ul className="bullets">{splitLines(e.bullets).map((b) => <li key={b}>{b}</li>)}</ul>
                </div>
              ))}
              {data.education.map((e) => (
                <div key={e.id} className="t-item"><p className="when">{e.period}</p>
                  <h3>{e.degree} — {e.school}</h3>
                  <ul className="bullets">{splitLines(e.bullets).map((b) => <li key={b}>{b}</li>)}</ul>
                </div>
              ))}
            </div>
            <div className="cert cine-reveal">
              {data.certifications.map((c) => (
                <div key={c.id} className="cert-card"><p className="when">{c.period}</p><h4>{c.name}</h4>
                  <p>{c.issuer}{c.description ? ` — ${c.description}` : ""}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <DesignPreviewStrip dark />
        <section id="contact" className="csec contact">
          <p className="sec-tag cine-reveal">( 06 ) — Contact</p>
          <a className="big-talk cine-reveal" href={`mailto:${s.email}`} data-cursor="EMAIL">
            Let&apos;s <span className="outline">talk</span> <span className="arr">↗</span>
          </a>
          <div className="contact-grid">
            <div className="cine-reveal">
              <p className="lead">Blockchain, full-stack or data — if it needs a real system behind it, I&apos;m interested. The fastest way to reach me is email.</p>
              <div className="email-row">
                <a className="addr" href={`mailto:${s.email}`}>{s.email}</a>
                <button type="button" className="copy-btn" onClick={copyEmail}>{copied ? "Copied ✓" : "Copy email"}</button>
              </div>
              <div className="socials">
                {s.github && <a href={s.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
                {s.linkedin && <a href={s.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
                {s.twitter && <a href={s.twitter} target="_blank" rel="noreferrer">Twitter ↗</a>}
                <a href={`mailto:${s.email}`}>Email ↗</a>
              </div>
              <div style={{ marginTop: 28 }}><CvButton data={data} className="btn solid magnetic" /></div>
              <p className="form-note" style={{ marginTop: 26 }}>{s.availability || "Open to opportunities"} — blockchain, full-stack or data engineering.</p>
            </div>
            <div className="cine-reveal">
              <ContactForm
                inputClass="w-full rounded-[14px] border border-[rgba(190,205,255,.15)] bg-[#0b142e] px-4 py-3.5 text-[#eef2ff] placeholder:text-[#9aa7c9]/60 outline-none focus:border-[#c8f542]"
                buttonClass="btn solid magnetic w-full justify-center disabled:opacity-50"
                labelClass="mb-1.5 block font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#9aa7c9]"
              />
            </div>
          </div>
        </section>
      </main>
      <footer className="cfoot">
        <span className="f-name">Noushad Alam</span><span>© 2026 Noushad Alam</span>
        <span>Systems, not screens</span><a href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}
