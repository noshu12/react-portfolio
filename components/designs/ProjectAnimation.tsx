"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectData } from "@/lib/types";

const CATEGORY_COLORS: Record<string, string> = {
  Blockchain: "#7c3aed",
  "Full-Stack": "#ea580c",
  "Data Engineering": "#0d9488",
};

/**
 * Code-rendered animated visual for every selected project — a small
 * living diagram of how that project works (escrow flow, satellite to
 * tree, cross-chain transfer, pipeline flow...). Pure SVG + CSS:
 * no video files, tiny weight, pauses off-screen, respects
 * prefers-reduced-motion. Admin image/video upload replaces it.
 */

const CSS = `
.pa * { transform-box: fill-box; }
/* Arms positioned with rotate(deg cx cy) need view-box coordinates —
   fill-box double-counts the centre and flings them across the labels. */
.pa .pa-spin > g { transform-box: view-box; }
.pa[data-paused="true"] * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) {
  .pa * { animation: none !important; }
}
@keyframes pa-dash { to { stroke-dashoffset: -28; } }
.pa-flow { stroke-dasharray: 6 8; animation: pa-dash 1.1s linear infinite; }
@keyframes pa-travel { 0% { transform: translateX(0); opacity: 0; } 12% { opacity: 1; } 88% { opacity: 1; } 100% { transform: translateX(var(--pa-dist, 180px)); opacity: 0; } }
.pa-travel { animation: pa-travel 3.2s ease-in-out infinite; }
@keyframes pa-travel2 { 0% { transform: translate(0,0); opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { transform: translate(var(--pa-dx, 160px), var(--pa-dy, -40px)); opacity: 0; } }
.pa-travel2 { animation: pa-travel2 3.6s ease-in-out infinite; }
@keyframes pa-pulse { 0%,100% { transform: scale(1); opacity: .9; } 50% { transform: scale(1.18); opacity: .45; } }
.pa-pulse { transform-origin: center; animation: pa-pulse 2.2s ease-in-out infinite; }
@keyframes pa-grow { 0% { transform: scaleY(.25); } 55% { transform: scaleY(1); } 100% { transform: scaleY(.25); } }
.pa-grow { transform-origin: bottom center; animation: pa-grow 3.4s ease-in-out infinite; }
@keyframes pa-spin { to { transform: rotate(360deg); } }
.pa-spin { transform-origin: center; animation: pa-spin 16s linear infinite; }
.pa-spin-rev { transform-origin: center; animation: pa-spin 22s linear infinite reverse; }
@keyframes pa-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
.pa-bob { animation: pa-bob 3s ease-in-out infinite; }
@keyframes pa-beam { 0%,100% { opacity: .12; } 50% { opacity: .5; } }
.pa-beam { animation: pa-beam 2.6s ease-in-out infinite; }
@keyframes pa-rain { 0% { transform: translateY(-6px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(26px); opacity: 0; } }
.pa-rain { animation: pa-rain 1.5s linear infinite; }
@keyframes pa-check { 0%,55% { stroke-dashoffset: 40; } 80%,100% { stroke-dashoffset: 0; } }
.pa-check { stroke-dasharray: 40; animation: pa-check 3.2s ease-in-out infinite; }
@keyframes pa-rise { 0% { transform: scaleY(.15); } 60%,100% { transform: scaleY(1); } }
.pa-rise { transform-origin: bottom center; animation: pa-rise 3s ease-in-out infinite alternate; }
@keyframes pa-blink { 0%,100% { opacity: 1; } 50% { opacity: .25; } }
.pa-blink { animation: pa-blink 1.6s ease-in-out infinite; }
`;

function Label({ x, y, children, fill }: { x: number; y: number; children: string; fill: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize="11" fontFamily="ui-monospace, monospace" letterSpacing="1.5" fill={fill}>
      {children}
    </text>
  );
}

function EscrowScene({ c }: { c: string }) {
  return (
    <g>
      <line x1="95" y1="105" x2="185" y2="105" stroke={c} strokeWidth="2.5" className="pa-flow" />
      <line x1="245" y1="105" x2="335" y2="105" stroke={c} strokeWidth="2.5" className="pa-flow" />
      {/* shopkeeper */}
      <circle cx="70" cy="88" r="14" fill="none" stroke={c} strokeWidth="3" />
      <path d="M48 128 q22 -22 44 0" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" />
      <Label x={70} y={152} fill={c}>SHOPKEEPER</Label>
      {/* escrow vault */}
      <rect x="188" y="72" width="54" height="66" rx="10" fill={c} opacity="0.16" />
      <rect x="188" y="72" width="54" height="66" rx="10" fill="none" stroke={c} strokeWidth="3" />
      <circle cx="215" cy="100" r="13" fill="none" stroke={c} strokeWidth="3" className="pa-pulse" />
      <path d="M208 100 l5 5 l9 -10" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" className="pa-check" />
      <Label x={215} y={158} fill={c}>ESCROW</Label>
      {/* supplier */}
      <rect x="338" y="82" width="44" height="40" rx="4" fill="none" stroke={c} strokeWidth="3" />
      <path d="M338 96 h44 M360 82 v40" stroke={c} strokeWidth="2" opacity="0.6" />
      <Label x={360} y={146} fill={c}>SUPPLIER</Label>
      {/* travelling coin */}
      <g className="pa-travel" style={{ ["--pa-dist" as string]: "250px" }}>
        <circle cx="82" cy="105" r="9" fill={c} />
        <text x="82" y="109" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#fff">₨</text>
      </g>
    </g>
  );
}

function SatelliteScene({ c }: { c: string }) {
  return (
    <g>
      {/* satellite */}
      <g className="pa-bob">
        <rect x="196" y="26" width="34" height="20" rx="4" fill="none" stroke={c} strokeWidth="3" />
        <rect x="158" y="30" width="34" height="12" rx="2" fill={c} opacity="0.35" />
        <rect x="234" y="30" width="34" height="12" rx="2" fill={c} opacity="0.35" />
        <circle cx="213" cy="52" r="4" fill={c} className="pa-blink" />
      </g>
      {/* beams */}
      <polygon points="213,56 120,168 306,168" fill={c} className="pa-beam" />
      {/* ground grid */}
      {[0, 1, 2, 3].map((i) => (
        <line key={`v${i}`} x1={110 + i * 68} y1="168" x2={86 + i * 84} y2="196" stroke={c} strokeWidth="1.4" opacity="0.45" />
      ))}
      <line x1="70" y1="196" x2="356" y2="196" stroke={c} strokeWidth="2.5" />
      {/* heat dots cooling */}
      <circle cx="120" cy="182" r="7" fill="#ef4444" className="pa-pulse" />
      <circle cx="176" cy="186" r="6" fill="#f97316" className="pa-pulse" style={{ animationDelay: "0.5s" }} />
      {/* trees growing */}
      {[238, 292, 338].map((x, i) => (
        <g key={x} className="pa-grow" style={{ animationDelay: `${i * 0.55}s` }}>
          <line x1={x} y1="196" x2={x} y2="166" stroke={c} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={x} cy="154" r="15" fill={c} opacity="0.75" />
          <circle cx={x - 11} cy="164" r="10" fill={c} opacity="0.5" />
          <circle cx={x + 11} cy="164" r="10" fill={c} opacity="0.5" />
        </g>
      ))}
      <Label x={213} y={222} fill={c}>SATELLITE → RIGHT TREE, RIGHT PLACE</Label>
    </g>
  );
}

function ChainScene({ c }: { c: string }) {
  const blocks = (x0: number, label: string) => (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={x0} y={52 + i * 46} width="58" height="36" rx="7" fill={c} opacity={0.12 + i * 0.1} />
          <rect x={x0} y={52 + i * 46} width="58" height="36" rx="7" fill="none" stroke={c} strokeWidth="2.5" />
          <circle cx={x0 + 16} cy={70 + i * 46} r="5" fill={c} className="pa-blink" style={{ animationDelay: `${i * 0.4}s` }} />
          <line x1={x0 + 28} y1={64 + i * 46} x2={x0 + 48} y2={64 + i * 46} stroke={c} strokeWidth="3" strokeLinecap="round" opacity="0.65" />
          <line x1={x0 + 28} y1={76 + i * 46} x2={x0 + 42} y2={76 + i * 46} stroke={c} strokeWidth="3" strokeLinecap="round" opacity="0.4" />
        </g>
      ))}
      <Label x={x0 + 29} y={212} fill={c}>{label}</Label>
    </g>
  );
  return (
    <g>
      {blocks(52, "SEPOLIA")}
      {blocks(316, "FUJI")}
      <path d="M122 86 Q 213 18 304 86" fill="none" stroke={c} strokeWidth="2.5" className="pa-flow" />
      <path d="M304 132 Q 213 196 122 132" fill="none" stroke={c} strokeWidth="2" opacity="0.5" className="pa-flow" />
      <g className="pa-travel2" style={{ ["--pa-dx" as string]: "182px", ["--pa-dy" as string]: "-6px" }}>
        <circle cx="122" cy="84" r="11" fill={c} />
        <text x="122" y="88" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#fff">1</text>
      </g>
      <Label x={213} y={122} fill={c}>CCIP BRIDGE</Label>
    </g>
  );
}

function PipelineScene({ c, variant }: { c: string; variant: "merge" | "weather" | "scd" }) {
  if (variant === "weather") {
    return (
      <g>
        <circle cx="86" cy="58" r="20" fill="#f59e0b" opacity="0.85" className="pa-pulse" />
        <g className="pa-bob">
          <ellipse cx="150" cy="66" rx="42" ry="20" fill={c} opacity="0.25" />
          <ellipse cx="178" cy="56" rx="30" ry="17" fill={c} opacity="0.35" />
        </g>
        {[128, 150, 172].map((x, i) => (
          <line key={x} x1={x} y1="92" x2={x - 6} y2="112" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" className="pa-rain" style={{ animationDelay: `${i * 0.35}s` }} />
        ))}
        <line x1="196" y1="86" x2="252" y2="110" stroke={c} strokeWidth="2.5" className="pa-flow" />
        {/* Airflow DAG */}
        {[
          [268, 92],
          [312, 70],
          [312, 118],
          [356, 94],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="15" fill={c} opacity="0.16" />
            <circle cx={x} cy={y} r="15" fill="none" stroke={c} strokeWidth="2.5" />
            <circle cx={x} cy={y} r="4.5" fill={c} className="pa-blink" style={{ animationDelay: `${i * 0.45}s` }} />
          </g>
        ))}
        <path d="M282 86 L298 76 M282 100 L298 112 M326 76 L342 88 M326 112 L342 100" stroke={c} strokeWidth="2" className="pa-flow" fill="none" />
        <Label x={312} y={158} fill={c}>AIRFLOW DAG</Label>
        <Label x={140} y={158} fill={c}>WEATHER API</Label>
        <line x1="60" y1="196" x2="372" y2="196" stroke={c} strokeWidth="2.5" />
        {[90, 140, 190, 240, 290, 340].map((x, i) => (
          <rect key={x} x={x} y={196 - 26 - (i % 3) * 14} width="26" height={26 + (i % 3) * 14} rx="4" fill={c} opacity={0.35 + (i % 3) * 0.2} className="pa-rise" style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
      </g>
    );
  }
  if (variant === "scd") {
    return (
      <g>
        {/* Compact flake: arm radius 42 around x=98, so the spinning arms
            (max reach x=140) can never sweep across the version rows. */}
        <g className="pa-spin" style={{ transformOrigin: "center" }}>
          {[0, 60, 120].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 98 105)`}>
              <line x1="98" y1="63" x2="98" y2="147" stroke={c} strokeWidth="4" strokeLinecap="round" />
              <path d="M86 75 L98 87 L110 75 M86 135 L98 123 L110 135" fill="none" stroke={c} strokeWidth="3.5" strokeLinecap="round" />
            </g>
          ))}
        </g>
        <Label x={98} y={196} fill={c}>SNOWFLAKE</Label>
        {/* Branch lines stop at each row's left edge — they never cross
            the v1/v2/v3 labels, which sit on solid pills inside the rows. */}
        <path d="M176 105 H214 M214 69 V161 M214 69 H244 M214 115 H244 M214 161 H244" fill="none" stroke={c} strokeWidth="2.5" className="pa-flow" />
        {[69, 115, 161].map((y) => (
          <circle key={y} cx="214" cy={y} r="3.5" fill={c} />
        ))}
        {/* version history rows */}
        {["v1 · 2024", "v2 · 2025", "v3 · now"].map((t, i) => (
          <g key={t}>
            <rect x="244" y={52 + i * 46} width="132" height="34" rx="8" fill={c} opacity={0.1 + i * 0.14} />
            <rect x="244" y={52 + i * 46} width="132" height="34" rx="8" fill="none" stroke={c} strokeWidth="2.2" />
            <rect x="262" y={59 + i * 46} width="96" height="20" rx="10" fill="#ffffff" opacity="0.88" />
            <text x="310" y={74 + i * 46} textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="ui-monospace, monospace" fill={c}>
              {t}
            </text>
          </g>
        ))}
        <Label x={310} y={212} fill={c}>CDC + SCD HISTORY</Label>
      </g>
    );
  }
  // merge: two sources into one warehouse
  return (
    <g>
      {[
        { y: 62, label: "PARENT CO." },
        { y: 140, label: "SUBSIDIARY" },
      ].map(({ y, label }) => (
        <g key={label}>
          <ellipse cx="82" cy={y - 16} rx="34" ry="10" fill={c} opacity="0.3" />
          <path d={`M48 ${y - 16} v32 a34 10 0 0 0 68 0 v-32`} fill="none" stroke={c} strokeWidth="2.8" />
          <path d={`M48 ${y} a34 10 0 0 0 68 0`} fill="none" stroke={c} strokeWidth="2" opacity="0.55" />
          <Label x={82} y={y + 44} fill={c}>{label}</Label>
        </g>
      ))}
      <path d="M122 62 Q 190 62 238 96" fill="none" stroke={c} strokeWidth="2.5" className="pa-flow" />
      <path d="M122 140 Q 190 140 238 112" fill="none" stroke={c} strokeWidth="2.5" className="pa-flow" />
      <circle cx="252" cy="104" r="17" fill={c} opacity="0.16" />
      <circle cx="252" cy="104" r="17" fill="none" stroke={c} strokeWidth="2.8" className="pa-pulse" />
      <path d="M244 104 l6 6 l11 -12" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" className="pa-check" />
      <Label x={252} y={146} fill={c}>ETL</Label>
      <line x1="276" y1="104" x2="312" y2="104" stroke={c} strokeWidth="2.5" className="pa-flow" />
      {[322, 348, 374].map((x, i) => (
        <rect key={x} x={x - 10} y={150 - (i + 1) * 26} width="20" height={(i + 1) * 26} rx="4" fill={c} opacity={0.4 + i * 0.25} className="pa-rise" style={{ animationDelay: `${i * 0.35}s` }} />
      ))}
      <line x1="306" y1="152" x2="392" y2="152" stroke={c} strokeWidth="2.5" />
      <Label x={349} y={176} fill={c}>ONE MODEL</Label>
    </g>
  );
}

function GenericScene({ c, title }: { c: string; title: string }) {
  return (
    <g>
      <circle cx="213" cy="112" r="34" fill={c} opacity="0.16" />
      <circle cx="213" cy="112" r="34" fill="none" stroke={c} strokeWidth="2.8" />
      <text x="213" y="122" textAnchor="middle" fontSize="22" fontWeight="bold" fill={c}>
        {title.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("")}
      </text>
      <g className="pa-spin" style={{ transformOrigin: "center" }}>
        <circle cx="213" cy="112" r="74" fill="none" stroke={c} strokeWidth="1.6" strokeDasharray="4 8" opacity="0.55" />
        <circle cx="213" cy="38" r="8" fill={c} />
        <circle cx="277" cy="149" r="6" fill={c} opacity="0.7" />
        <circle cx="149" cy="149" r="6" fill={c} opacity="0.7" />
      </g>
      <g className="pa-spin-rev" style={{ transformOrigin: "center" }}>
        <circle cx="213" cy="112" r="98" fill="none" stroke={c} strokeWidth="1.2" strokeDasharray="2 10" opacity="0.35" />
        <circle cx="311" cy="112" r="5" fill={c} opacity="0.8" />
      </g>
    </g>
  );
}

export default function ProjectAnimation({
  project,
  className = "",
  dark = false,
}: {
  project: ProjectData;
  className?: string;
  dark?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setPaused(!entries[0].isIntersecting),
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const c = CATEGORY_COLORS[project.category] ?? "#334155";
  const slug = project.slug.toLowerCase();

  // Admin-chosen diagram wins; "auto" derives from the field/category
  // (with the original six projects keeping their specific scenes).
  const chosen = (project.diagramType || "auto").toLowerCase();
  const cat = project.category.toLowerCase();
  let scene: React.ReactNode;
  if (chosen === "escrow") scene = <EscrowScene c={c} />;
  else if (chosen === "satellite") scene = <SatelliteScene c={c} />;
  else if (chosen === "chain") scene = <ChainScene c={c} />;
  else if (chosen === "weather") scene = <PipelineScene c={c} variant="weather" />;
  else if (chosen === "scd") scene = <PipelineScene c={c} variant="scd" />;
  else if (chosen === "pipeline") scene = <PipelineScene c={c} variant="merge" />;
  else if (chosen === "generic") scene = <GenericScene c={c} title={project.title} />;
  else if (slug.includes("asan") || slug.includes("tijarat")) scene = <EscrowScene c={c} />;
  else if (slug.includes("kucip")) scene = <SatelliteScene c={c} />;
  else if (slug.includes("weather")) scene = <PipelineScene c={c} variant="weather" />;
  else if (slug.includes("snowflake") || slug.includes("scd")) scene = <PipelineScene c={c} variant="scd" />;
  else if (cat.includes("blockchain") || cat.includes("chain")) scene = <ChainScene c={c} />;
  else if (cat.includes("data")) scene = <PipelineScene c={c} variant="merge" />;
  else if (cat.includes("full")) scene = <EscrowScene c={c} />;
  else scene = <GenericScene c={c} title={project.title} />;

  return (
    <div
      ref={ref}
      data-paused={paused}
      className={`pa relative overflow-hidden ${className}`}
      style={{
        background: dark
          ? `radial-gradient(120% 140% at 50% 0%, ${c}30 0%, #0a1128 62%)`
          : `linear-gradient(150deg, ${c}14 0%, ${c}2e 100%)`,
      }}
      role="img"
      aria-label={`Animated diagram of ${project.title}`}
    >
      <style>{CSS}</style>
      <svg viewBox="0 0 426 240" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        {scene}
      </svg>
    </div>
  );
}
