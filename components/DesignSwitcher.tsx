"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { SiteData } from "@/lib/types";

/**
 * 7-design button system.
 *
 * Performance: each design is a separate dynamically-imported chunk.
 * Only the active design's code is rendered; the next design (and, when
 * the browser is idle, the rest) is prefetched so pressing the button
 * feels instant. Content comes once from the database and is shared by
 * all seven — switching never refetches data.
 *
 * Crash-proofing: a design chunk that fails to download (flaky network,
 * or a fresh deploy replacing chunk files while the page is open) used
 * to throw ChunkLoadError with no error boundary, taking the whole page
 * down with "Application error: a client-side exception" — seen live
 * switching 6 Bento -> 7 Cinematic, whose chunk loads for the first
 * time on that press. Now the active design sits inside an error
 * boundary that recreates the lazy component and retries the download
 * automatically; only after repeated failures does it show a small
 * retry card, never a dead page. Prefetching makes the failure itself
 * rare, because the chunk is usually already local before the press.
 */

const Loading = () => (
  <div className="flex min-h-screen items-center justify-center bg-neutral-100 font-mono text-sm tracking-widest text-neutral-500 uppercase">
    Loading design…
  </div>
);

type DesignProps = { data: SiteData; entryKey?: number };
type Loader = () => Promise<{ default: React.ComponentType<DesignProps> }>;

const DESIGNS: { name: string; load: Loader }[] = [
  { name: "Swiss Grid", load: () => import("./designs/SwissGrid") },
  { name: "Brutalist", load: () => import("./designs/Brutalist") },
  { name: "Retro Terminal", load: () => import("./designs/RetroTerminal") },
  { name: "Paper Collage", load: () => import("./designs/PaperCollage") },
  { name: "Cream Editorial", load: () => import("./designs/CreamEditorial") },
  { name: "Bento Pop", load: () => import("./designs/BentoPop") },
  { name: "Cinematic Navy", load: () => import("./designs/JawDropping") },
];

const MAX_RETRIES = 3;

class DesignErrorBoundary extends Component<
  { resetKey: string; onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) {
      this.setState({ failed: false });
    }
  }
  render() {
    // While a retry is being prepared the parent swaps in a fresh lazy
    // component (new resetKey), which clears this state above.
    return this.state.failed ? <Loading /> : this.props.children;
  }
}

export default function DesignSwitcher({ data }: { data: SiteData }) {
  // Always open on design 1 (Swiss Grid), every load. No persisted restore.
  const [index, setIndex] = useState(0);
  // Bumped on EVERY switch so the incoming design always remounts fresh —
  // its entry animation (e.g. Swiss 0-100% counter) replays on every
  // entry, including switching back 7 -> 1 or re-selecting the same design.
  const [visit, setVisit] = useState(0);
  // Chunk-load retries for the current design; reset on every switch.
  const [retry, setRetry] = useState(0);
  const [gaveUp, setGaveUp] = useState(false);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const switchTo = useCallback((i: number) => {
    if (retryTimer.current) clearTimeout(retryTimer.current);
    setIndex(i);
    setVisit((v) => v + 1);
    setRetry(0);
    setGaveUp(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  // Preview strip cards ask to jump straight to a design.
  useEffect(() => {
    const onSwitch = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      if (Number.isInteger(i) && i >= 0 && i < DESIGNS.length) switchTo(i);
    };
    window.addEventListener("switch-design", onSwitch);
    return () => window.removeEventListener("switch-design", onSwitch);
  }, [switchTo]);

  // Prefetch the next design right away, then the rest when idle, so a
  // button press almost never waits on (or fails) a chunk download.
  useEffect(() => {
    const nextLoad = DESIGNS[(index + 1) % DESIGNS.length].load;
    const t = setTimeout(() => { void nextLoad().catch(() => {}); }, 600);
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => DESIGNS.forEach((d) => { void d.load().catch(() => {}); }), { timeout: 4000 })
      : undefined;
    return () => {
      clearTimeout(t);
      if (idle !== undefined && window.cancelIdleCallback) window.cancelIdleCallback(idle);
    };
  }, [index]);

  useEffect(() => () => { if (retryTimer.current) clearTimeout(retryTimer.current); }, []);

  const next = useCallback(() => {
    switchTo((index + 1) % DESIGNS.length);
  }, [index, switchTo]);

  const handleDesignError = useCallback(() => {
    if (retry >= MAX_RETRIES) {
      setGaveUp(true);
      return;
    }
    // Recreate the lazy component after a short pause: a fresh dynamic()
    // re-requests the chunk instead of re-throwing the cached failure.
    retryTimer.current = setTimeout(() => setRetry((r) => r + 1), 700);
  }, [retry]);

  // A new component type per design/retry — recreating it is what makes
  // a retry actually refetch a failed chunk.
  const Active = useMemo(
    () => dynamic(DESIGNS[index].load, { loading: Loading }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index, retry],
  );

  return (
    <>
      <div key={`${index}-${visit}`} className="design-enter">
        {gaveUp ? (
          <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-neutral-100 px-6 text-center">
            <p className="font-mono text-sm tracking-widest text-neutral-600 uppercase">
              This design could not load — check your connection.
            </p>
            <button
              type="button"
              onClick={() => { setGaveUp(false); setRetry((r) => r + 1); }}
              className="rounded-full bg-neutral-900 px-6 py-3 font-mono text-sm tracking-widest text-white uppercase"
            >
              Try again
            </button>
          </div>
        ) : (
          <DesignErrorBoundary resetKey={`${index}-${visit}-${retry}`} onError={handleDesignError}>
            <Active data={data} entryKey={visit} />
          </DesignErrorBoundary>
        )}
      </div>

      <button
        type="button"
        onClick={next}
        aria-label={`Switch design. Current: ${DESIGNS[index].name}, ${index + 1} of ${DESIGNS.length}. Press for the next design.`}
        className="group fixed right-3 bottom-3 z-[80] flex h-9 items-center gap-1.5 rounded-full bg-neutral-900/95 pr-2.5 pl-1.5 text-white shadow-2xl ring-1 ring-white/25 backdrop-blur transition-transform duration-300 hover:scale-[1.03] active:scale-95 sm:right-4 sm:bottom-4 sm:h-10 sm:gap-2 sm:pr-3.5 sm:pl-2"
      >
        <span aria-hidden="true" className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#c8f31d] text-neutral-900 transition-transform duration-500 group-hover:rotate-180 sm:h-6 sm:w-6">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
          </svg>
        </span>
        <span className="text-left leading-tight">
          <span className="hidden text-[9px] font-medium tracking-[0.18em] text-white/70 uppercase sm:block">
            Design {index + 1}/{DESIGNS.length}
          </span>
          <span className="block text-[11px] leading-none font-semibold whitespace-nowrap sm:hidden">{index + 1}/{DESIGNS.length}</span>
          <span className="hidden text-[12px] leading-none font-semibold whitespace-nowrap sm:block">{DESIGNS[index].name}</span>
        </span>
      </button>
    </>
  );
}
