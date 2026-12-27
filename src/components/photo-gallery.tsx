"use client";

import Image from "next/image";
import { useRef } from "react";
import type { Locale } from "@/lib/i18n";
import PhotoViewer, { type PhotoViewerHandle } from "./photo-viewer";

const LABELS = {
  mk: { open: "Отвори фотографија", all: (n: number) => `Сите ${n} фотографии` },
  en: { open: "Open photo", all: (n: number) => `All ${n} photos` },
  el: { open: "Άνοιγμα φωτογραφίας", all: (n: number) => `Όλες οι φωτογραφίες (${n})` },
};

/** The place page's photos, cover first; any photo opens over the whole screen. */
export default function PhotoGallery({ images, title, lang }: { images: string[]; title: string; lang: Locale }) {
  const t = LABELS[lang];
  const viewer = useRef<PhotoViewerHandle>(null);
  const n = images.length;
  const open = (i: number) => viewer.current?.open(i);

  if (n === 0) return null;

  // Most photos are upright, so three stand side by side; a pair is wide and a single one is square.
  const grid = n === 1 ? "" : n === 2 ? "md:grid-cols-2" : "md:grid-cols-3";
  const shape = n === 1 ? "md:aspect-square" : n === 2 ? "md:aspect-[4/3]" : "md:aspect-[3/4] md:max-h-[480px] md:w-full";
  const sizes = n === 1 ? "(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw" : n === 2 ? "(min-width: 768px) 45vw, calc(72vw - 22px)" : "(min-width: 768px) 30vw, calc(72vw - 22px)";

  return (
    <>
      {/* Phones swipe through every photo in one row, square because most photos are upright; from tablet up the first three are shown and the rest are one click away. */}
      <div className="relative">
        <div className={`-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:grid md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden ${grid}`}>
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => open(i)}
              aria-label={`${t.open}: ${title} ${i + 1}`}
              className={`relative block shrink-0 cursor-zoom-in snap-start overflow-hidden rounded-card bg-surface-2 transition hover:opacity-90 ${n === 1 ? "aspect-[4/3] w-full sm:max-md:aspect-[5/2]" : "aspect-square w-[72%] sm:w-[44%] md:w-auto"} ${shape} ${i > 2 ? "md:hidden" : ""}`}
            >
              <Image src={src} alt={`${title} ${i + 1}`} fill priority={i === 0} sizes={sizes} className="object-cover" />
            </button>
          ))}
        </div>
        {n > 3 && (
          <button type="button" onClick={() => open(0)} className="absolute bottom-4 right-4 hidden min-h-11 items-center rounded-full bg-white px-5 text-sm font-bold text-foreground shadow-card transition hover:bg-foreground hover:text-white md:inline-flex">
            {t.all(n)}
          </button>
        )}
      </div>
      <PhotoViewer ref={viewer} images={images} title={title} lang={lang} />
    </>
  );
}
