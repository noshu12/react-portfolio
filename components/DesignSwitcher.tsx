"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { SiteData } from "@/lib/types";

/**
 * 7-design button system.
 *
 * Performance: each design is a separate dynamically-imported chunk.
 * Only the active design's code is downloaded and rendered; the next
 * design is prefetched quietly after the page settles so pressing the
 * button feels instant. Content comes once from the database and is
 * shared by all seven — switching never refetches data.
 */

const Loading = () => (
  <div className="flex min-h-screen items-center justify-center bg-neutral-100 font-mono text-sm tracking-widest text-neutral-500 uppercase">
    Loading design…
  </div>
);

const DESIGNS = [
  { name: "Swiss Grid", Component: dynamic(() => import("./designs/SwissGrid"), { loading: Loading }) },
  { name: "Brutalist", Component: dynamic(() => import("./designs/Brutalist"), { loading: Loading }) },
  { name: "Retro Terminal", Component: dynamic(() => import("./designs/RetroTerminal"), { loading: Loading }) },
  { name: "Paper Collage", Component: dynamic(() => import("./designs/PaperCollage"), { loading: Loading }) },
  { name: "Cream Editorial", Component: dynamic(() => import("./designs/CreamEditorial"), { loading: Loading }) },
  { name: "Bento Pop", Component: dynamic(() => import("./designs/BentoPop"), { loading: Loading }) },
  { name: "Cinematic Navy", Component: dynamic(() => import("./designs/JawDropping"), { loading: Loading }) },
];


export default function DesignSwitcher({ data }: { data: SiteData }) {
  // Always open on design 1 (Swiss Grid), every load. No persisted restore.
  const [index, setIndex] = useState(0);
  // Bumped on EVERY switch so the incoming design always remounts fresh —
  // its entry animation (e.g. Swiss 0-100% counter) replays on every
  // entry, including switching back 7 -> 1 or re-selecting the same design.
  const [visit, setVisit] = useState(0);

  // Preview strip cards ask to jump straight to a design.
  useEffect(() => {
    const onSwitch = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      if (Number.isInteger(i) && i >= 0 && i < DESIGNS.length) {
        setIndex(i);
        setVisit((v) => v + 1);
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    };
    window.addEventListener("switch-design", onSwitch);
    return () => window.removeEventListener("switch-design", onSwitch);
  }, []);

  const next = useCallback(() => {
    setIndex((current) => (current + 1) % DESIGNS.length);
    setVisit((v) => v + 1);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const Active = DESIGNS[index].Component;

  return (
    <>
      <div key={`${index}-${visit}`} className="design-enter pb-24 sm:pb-28">
        <Active data={data} entryKey={visit} />
      </div>

      <button
        type="button"
        onClick={next}
        aria-label={`Switch design. Current: ${DESIGNS[index].name}, ${index + 1} of ${DESIGNS.length}. Press for the next design.`}
        className="group fixed right-3 bottom-3 z-[80] flex scale-90 items-center gap-2 rounded-full bg-neutral-900/95 py-1.5 pr-3 pl-2 text-white shadow-2xl ring-1 ring-white/25 backdrop-blur transition-transform duration-300 hover:scale-95 active:scale-90 sm:right-6 sm:bottom-6 sm:scale-100 sm:gap-2.5 sm:py-2 sm:pr-4 sm:pl-3"
      >
        <span aria-hidden="true" className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#c8f31d] sm:h-8 sm:w-8 text-neutral-900 transition-transform duration-500 group-hover:rotate-180">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
          </svg>
        </span>
        <span className="text-left leading-tight">
          <span className="block text-[10px] font-medium tracking-[0.18em] text-white/60 uppercase">
            Design {index + 1}/{DESIGNS.length}
          </span>
          <span className="block text-xs font-semibold whitespace-nowrap sm:text-sm">{DESIGNS[index].name}</span>
        </span>
      </button>
    </>
  );
}
