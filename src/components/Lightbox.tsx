"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Site-wide image lightbox.
 *
 * Any element with `data-zoom="<image src>"` opens the viewer when clicked. Every visible zoomable image on the page
 * forms one gallery (in page order), so visitors can step through a project with the arrow keys or by swiping.
 * Zoom: wheel, double-click/double-tap, pinch, or the + / − buttons; drag to pan when zoomed.
 *
 * Use <Zoomable> to make an image open the lightbox; it works from server components.
 */

type Shot = { src: string; alt: string; width?: number; height?: number };

const MIN = 1;
const MAX = 5;

function ZoomIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4M11 8v6M8 11h6" />
    </svg>
  );
}

/** Wraps an image so a click opens it full size in the lightbox. */
export function Zoomable({
  src,
  alt,
  width,
  height,
  className = "",
  children,
}: {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      data-zoom={src}
      data-zoom-alt={alt}
      data-zoom-w={width}
      data-zoom-h={height}
      aria-label={`View full size: ${alt}`}
      className={`group/zoom relative block w-full cursor-zoom-in text-left ${className}`}
    >
      {children}
      <span className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 items-center justify-center bg-ink/70 text-paper opacity-0 transition-opacity group-hover/zoom:opacity-100 group-focus-visible/zoom:opacity-100">
        <ZoomIcon />
      </span>
    </button>
  );
}

/** Small corner button for tiles whose main click goes somewhere else (e.g. a project page). */
export function ZoomButton({ src, alt, width, height, className = "" }: Shot & { className?: string }) {
  return (
    <button
      type="button"
      data-zoom={src}
      data-zoom-alt={alt}
      data-zoom-w={width}
      data-zoom-h={height}
      aria-label={`View full size: ${alt}`}
      className={`z-10 flex h-9 w-9 items-center justify-center bg-ink/75 text-paper transition-colors hover:bg-[#FF6600] focus-visible:bg-[#FF6600] ${className}`}
    >
      <ZoomIcon />
    </button>
  );
}

function collect(): Shot[] {
  const seen = new Set<string>();
  const out: Shot[] = [];
  document.querySelectorAll<HTMLElement>("[data-zoom]").forEach((el) => {
    const src = el.dataset.zoom;
    if (!src || seen.has(src)) return;
    // Skip anything hidden (e.g. home tiles hidden on mobile, filtered-out tiles).
    if (!el.getClientRects().length) return;
    seen.add(src);
    out.push({
      src,
      alt: el.dataset.zoomAlt ?? "",
      width: el.dataset.zoomW ? Number(el.dataset.zoomW) : undefined,
      height: el.dataset.zoomH ? Number(el.dataset.zoomH) : undefined,
    });
  });
  return out;
}

export function LightboxRoot() {
  const [shots, setShots] = useState<Shot[]>([]);
  const [index, setIndex] = useState(-1);
  const open = index >= 0 && index < shots.length;
  const returnFocus = useRef<HTMLElement | null>(null);

  // Open from any [data-zoom] click on the page.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-zoom]");
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      const list = collect();
      const i = list.findIndex((s) => s.src === el.dataset.zoom);
      returnFocus.current = el;
      setShots(list);
      setIndex(Math.max(0, i));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const close = useCallback(() => {
    setIndex(-1);
    returnFocus.current?.focus({ preventScroll: true });
  }, []);

  if (!open) return null;
  return <Viewer shots={shots} index={index} setIndex={setIndex} close={close} />;
}

function Viewer({ shots, index, setIndex, close }: { shots: Shot[]; index: number; setIndex: (i: number) => void; close: () => void }) {
  const shot = shots[index];
  const many = shots.length > 1;
  const stage = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [view, setView] = useState({ s: 1, x: 0, y: 0 });
  const [loaded, setLoaded] = useState(false);
  const [animate, setAnimate] = useState(true);
  const viewRef = useRef(view);
  viewRef.current = view;

  const go = useCallback((d: number) => setIndex((index + d + shots.length) % shots.length), [index, setIndex, shots.length]);

  // Reset on image change; preload neighbours.
  useEffect(() => {
    setView({ s: 1, x: 0, y: 0 });
    setLoaded(false);
    if (many) [index + 1, index - 1].forEach((i) => { const im = new Image(); im.src = shots[(i + shots.length) % shots.length].src; });
  }, [index, many, shots]);

  // Lock page scroll, focus the dialog.
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    closeBtn.current?.focus({ preventScroll: true });
    return () => { root.style.overflow = prev; };
  }, []);

  /** Keep the image from being dragged off screen. */
  const clamp = useCallback((s: number, x: number, y: number) => {
    const st = stage.current, im = img.current;
    if (!st || !im) return { s, x, y };
    const W = st.clientWidth, H = st.clientHeight;
    const w = im.offsetWidth * s, h = im.offsetHeight * s;
    const mx = Math.max(0, (w - W) / 2), my = Math.max(0, (h - H) / 2);
    return { s, x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
  }, []);

  /** Zoom to `next`, keeping the point (cx, cy) in client coordinates still. */
  const zoomTo = useCallback((next: number, cx?: number, cy?: number) => {
    const st = stage.current;
    const { s, x, y } = viewRef.current;
    const ns = Math.min(MAX, Math.max(MIN, next));
    if (!st) return;
    const r = st.getBoundingClientRect();
    const px = (cx ?? r.left + r.width / 2) - (r.left + r.width / 2);
    const py = (cy ?? r.top + r.height / 2) - (r.top + r.height / 2);
    const k = ns / s;
    setView(ns === 1 ? { s: 1, x: 0, y: 0 } : clamp(ns, px - (px - x) * k, py - (py - y) * k));
  }, [clamp]);

  // Keyboard: Esc, arrows, + / − / 0, and a simple focus trap.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight" && many) go(1);
      else if (e.key === "ArrowLeft" && many) go(-1);
      else if (e.key === "+" || e.key === "=") { setAnimate(true); zoomTo(viewRef.current.s * 1.5); }
      else if (e.key === "-" || e.key === "_") { setAnimate(true); zoomTo(viewRef.current.s / 1.5); }
      else if (e.key === "0") { setAnimate(true); zoomTo(1); }
      else if (e.key === "Tab") {
        const f = stage.current?.closest("[role=dialog]")?.querySelectorAll<HTMLElement>("button");
        if (!f || !f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go, many, zoomTo]);

  // Wheel zoom (non-passive so the page doesn't scroll).
  useEffect(() => {
    const st = stage.current;
    if (!st) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setAnimate(false);
      zoomTo(viewRef.current.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY);
    };
    st.addEventListener("wheel", onWheel, { passive: false });
    return () => st.removeEventListener("wheel", onWheel);
  }, [zoomTo]);

  // Pointer gestures: drag to pan, pinch to zoom, swipe to change image, double-tap to zoom.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ startX: number; startY: number; vx: number; vy: number; dist?: number; s0?: number; moved: boolean; t: number } | null>(null);
  const lastTap = useRef(0);
  const [swipe, setSwipe] = useState(0);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setAnimate(false);
    const pts = [...pointers.current.values()];
    const { x, y, s } = viewRef.current;
    if (pts.length === 2) {
      gesture.current = { startX: (pts[0].x + pts[1].x) / 2, startY: (pts[0].y + pts[1].y) / 2, vx: x, vy: y, dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), s0: s, moved: true, t: Date.now() };
    } else {
      gesture.current = { startX: e.clientX, startY: e.clientY, vx: x, vy: y, moved: false, t: Date.now() };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    const pts = [...pointers.current.values()];
    if (pts.length >= 2 && g.dist && g.s0) {
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      zoomTo(g.s0 * (d / g.dist), (pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
      return;
    }
    const dx = e.clientX - g.startX, dy = e.clientY - g.startY;
    if (Math.abs(dx) + Math.abs(dy) > 6) g.moved = true;
    if (viewRef.current.s > 1) setView(clamp(viewRef.current.s, g.vx + dx, g.vy + dy));
    else if (many) setSwipe(dx);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size > 0) {
      // One finger left after a pinch: continue as a pan from here.
      const [p] = [...pointers.current.values()];
      gesture.current = { startX: p.x, startY: p.y, vx: viewRef.current.x, vy: viewRef.current.y, moved: true, t: Date.now() };
      return;
    }
    gesture.current = null;
    setAnimate(true);
    if (!g) return;
    if (swipe) {
      const dx = swipe;
      setSwipe(0);
      if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
      return;
    }
    if (!g.moved && e.target === e.currentTarget && viewRef.current.s === 1 && e.pointerType === "mouse") {
      // Click on the dark backdrop closes.
      close();
      return;
    }
    if (!g.moved) {
      const now = Date.now();
      if (now - lastTap.current < 300) {
        zoomTo(viewRef.current.s > 1 ? 1 : 2.5, e.clientX, e.clientY);
        lastTap.current = 0;
      } else lastTap.current = now;
    }
  };

  const btn = "flex h-11 w-11 items-center justify-center text-paper/90 transition-colors hover:bg-paper/10 hover:text-paper disabled:opacity-30";

  return (
    <div role="dialog" aria-modal="true" aria-label="Image viewer" className="fixed inset-0 z-[100] flex flex-col bg-[#0b0b0b] text-paper">
      <div className="flex items-center gap-2 px-3 py-2 sm:px-5">
        <p className="min-w-0 flex-1 truncate text-sm text-paper/80">
          {many && <span className="mr-3 font-semibold tabular-nums text-paper">{index + 1} / {shots.length}</span>}
          {shot.alt}
        </p>
        <button type="button" className={btn} onClick={() => { setAnimate(true); zoomTo(view.s / 1.5); }} disabled={view.s <= MIN} aria-label="Zoom out">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
        </button>
        <span className="hidden w-12 text-center text-xs tabular-nums text-paper/70 sm:block">{Math.round(view.s * 100)}%</span>
        <button type="button" className={btn} onClick={() => { setAnimate(true); zoomTo(view.s * 1.5); }} disabled={view.s >= MAX} aria-label="Zoom in">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
        </button>
        <a href={shot.src} target="_blank" rel="noopener" className={`${btn} hidden sm:flex`} aria-label="Open original in a new tab">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
        </a>
        <button ref={closeBtn} type="button" className={btn} onClick={close} aria-label="Close">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>

      <div
        ref={stage}
        className={`relative flex flex-1 touch-none select-none items-center justify-center overflow-hidden ${view.s > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={(e) => { if (e.target === img.current) { setAnimate(true); zoomTo(view.s > 1 ? 1 : 2.5, e.clientX, e.clientY); } }}
      >
        {!loaded && <span className="absolute h-8 w-8 animate-spin rounded-full border-2 border-paper/20 border-t-[#FF6600]" aria-hidden="true" />}
        {/* eslint-disable-next-line @next/next/no-img-element -- full-resolution original, zoomed by transform */}
        <img
          ref={img}
          key={shot.src}
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          draggable={false}
          onLoad={() => setLoaded(true)}
          className={`pointer-events-auto max-h-full max-w-full object-contain p-2 sm:p-6 ${loaded ? "opacity-100" : "opacity-0"} ${animate ? "transition-[transform,opacity] duration-200 ease-out" : "transition-opacity"}`}
          style={{ transform: `translate3d(${view.x + swipe}px, ${view.y}px, 0) scale(${view.s})`, transformOrigin: "center center" }}
        />
        {many && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous image" className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center bg-ink/60 text-paper hover:bg-[#FF6600] sm:flex">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next image" className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center bg-ink/60 text-paper hover:bg-[#FF6600] sm:flex">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
            </button>
          </>
        )}
      </div>
      <p className="pb-3 text-center text-[11px] uppercase tracking-[0.14em] text-paper/50">
        <span className="hidden sm:inline">Scroll or double-click to zoom · drag to move · ← → to browse · Esc to close</span>
        <span className="sm:hidden">Pinch or double-tap to zoom{many ? " · swipe to browse" : ""}</span>
      </p>
    </div>
  );
}
