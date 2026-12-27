"use client";

import Image from "next/image";
import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { ArrowIcon, CloseIcon } from "./icons";

const LABELS = {
  mk: { open: "Отвори фотографија", close: "Затвори", prev: "Претходна", next: "Следна", of: (i: number, n: number) => `${i} од ${n}` },
  en: { open: "Open photo", close: "Close", prev: "Previous", next: "Next", of: (i: number, n: number) => `${i} of ${n}` },
  el: { open: "Άνοιγμα φωτογραφίας", close: "Κλείσιμο", prev: "Προηγούμενη", next: "Επόμενη", of: (i: number, n: number) => `${i} από ${n}` },
};

export interface PhotoViewerHandle {
  open: (index: number) => void;
}

/** Photos over the whole screen (native <dialog>, so focus, Esc and the backdrop behave). Arrow keys and swipes move between them. */
export default function PhotoViewer({ images, title, lang, ref }: { images: string[]; title: string; lang: Locale; ref: React.Ref<PhotoViewerHandle> }) {
  const t = LABELS[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = images.length;
  // The photo in view first, then its two neighbours, loaded in advance so that a swipe shows the next one at once.
  const near = [...new Set([index, (index + 1) % n, (index - 1 + n) % n])];

  useImperativeHandle(ref, () => ({
    open: (i) => {
      setIndex(i);
      dialog.current?.showModal();
    },
  }), []);
  const go = useCallback((step: number) => setIndex((i) => (i + step + n) % n), [n]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    d.addEventListener("keydown", onKey);
    return () => d.removeEventListener("keydown", onKey);
  }, [go]);

  // The black around the photo closes the window. The photo's box is as big as the window, so what is drawn in it is worked out.
  const onBlack = (e: React.MouseEvent) => {
    const img = dialog.current?.querySelector("img");
    if (!img || (e.target as Element).closest("button")) return false;
    const r = img.getBoundingClientRect();
    const s = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
    return Math.abs(e.clientX - r.left - r.width / 2) > (img.naturalWidth * s) / 2 || Math.abs(e.clientY - r.top - r.height / 2) > (img.naturalHeight * s) / 2;
  };

  return (
    <dialog
      ref={dialog}
      data-lenis-prevent
      aria-label={title}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-white backdrop:bg-black/80"
      onClick={(e) => { if (onBlack(e)) dialog.current?.close(); }}
      // One finger sideways is the next photo; two fingers, and any move in a photo that is zoomed in, are not.
      onTouchStart={(e) => {
        const zoomed = (window.visualViewport?.scale ?? 1) > 1.05;
        touch.current = e.touches.length > 1 || zoomed ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 p-3 low:absolute low:inset-x-0 low:top-0 low:z-10">
          <span className="px-2 text-sm font-bold tabular-nums text-white/80" aria-live="polite">{n > 1 && t.of(index + 1, n)}</span>
          <button type="button" onClick={() => dialog.current?.close()} aria-label={t.close} className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
            <CloseIcon />
          </button>
        </div>
        <div className={`relative min-h-0 flex-1 ${n === 1 ? "max-xl:mb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] low:mb-0!" : ""}`}>
          {near.map((i) => <Image key={images[i]} src={images[i]} alt={n > 1 ? `${title} ${i + 1}` : title} fill sizes="100vw" className={`object-contain ${i === index ? "" : "invisible"}`} />)}
        </div>
        {n > 1 && (
          <div className="flex justify-center gap-3 p-4 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] low:absolute low:inset-x-0 low:top-1/2 low:-translate-y-1/2 low:justify-between low:px-[max(1rem,env(safe-area-inset-left,0px),env(safe-area-inset-right,0px))] low:pb-4">
            <button type="button" onClick={() => go(-1)} aria-label={t.prev} className="flex h-11 w-14 touch-manipulation items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"><ArrowIcon size={18} className="rotate-180" /></button>
            <button type="button" onClick={() => go(1)} aria-label={t.next} className="flex h-11 w-14 touch-manipulation items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"><ArrowIcon size={18} /></button>
          </div>
        )}
      </div>
    </dialog>
  );
}

/** Lies over a picture on a phone and a tablet, where it is small: a tap shows it over the whole screen. */
export function OpenPhoto({ src, title, lang }: { src: string; title: string; lang: Locale }) {
  const viewer = useRef<PhotoViewerHandle>(null);
  return (
    <>
      <button type="button" onClick={() => viewer.current?.open(0)} aria-label={`${LABELS[lang].open}: ${title}`} className="absolute inset-0 cursor-zoom-in rounded-card xl:hidden" />
      <PhotoViewer ref={viewer} images={[src]} title={title} lang={lang} />
    </>
  );
}
