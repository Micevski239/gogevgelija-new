"use client";

import { Children, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowIcon } from "./icons";

// Where each row was left. After Back or Forward it opens there; opened in any other way it starts from its first tile.
const leftAt = new Map<string, number>();
let wentBack = false;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => { wentBack = true; });
  window.addEventListener("click", () => { wentBack = false; }, true);
}

/**
 * A row of tiles that scrolls sideways when there are more than fit. Phones swipe; from `md` up a pair of
 * arrows sits under the row on either side of `footer` (the "see all" button), and only while there is
 * somewhere to scroll. Desktop pages through 3 × 2 blocks read row by row; a tablet shows three in one row, or two
 * when it lies and the row has only half of the page (`half`). Below `xl` each page wrapper is `display: contents`,
 * so the tiles are one plain swipeable row. `toEnd` marks the tiles that go to the end of it on a phone and a tablet.
 */
export default function ScrollRow({ children, label, prevLabel, nextLabel, footer, half = false, toEnd }: {
  children: React.ReactNode;
  label: string;
  prevLabel: string;
  nextLabel: string;
  footer?: React.ReactNode;
  half?: boolean;
  toEnd?: boolean[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const key = `${usePathname()} ${label}`;

  useLayoutEffect(() => {
    if (wentBack && ref.current) ref.current.scrollLeft = leftAt.get(key) ?? 0;
  }, [key]);

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => { leftAt.set(key, el.scrollLeft); measure(); };
    measure();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, [measure, key]);

  const pages: React.ReactNode[][] = [];
  const items = Children.toArray(children);
  for (let i = 0; i < items.length; i += 6) pages.push(items.slice(i, i + 6));

  const go = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth, behavior: "smooth" });
  const scrollable = !(edges.start && edges.end);
  const width = items.length === 1 ? "w-full" : "w-[72%]";
  const arrow = "flex h-11 w-11 items-center justify-center rounded-full border border-foreground/15 transition hover:border-foreground hover:bg-foreground hover:text-white disabled:pointer-events-none disabled:opacity-30";

  return (
    <div className="flex flex-col gap-8 lg:max-xl:flex-1">
      <div
        ref={ref}
        role="region"
        aria-label={label}
        className={`-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:scroll-px-0 md:gap-5 md:px-0 md:max-xl:justify-center-safe [&::-webkit-scrollbar]:hidden [--per:3] ${half ? "lg:[--per:2]" : ""}`}
      >
        {pages.map((page, i) => (
          <div key={i} className="contents xl:grid xl:w-full xl:shrink-0 xl:snap-start xl:grid-cols-3 xl:content-start xl:gap-x-4 xl:gap-y-7">
            {page.map((child, j) => (
              <div key={j} className={`${width} shrink-0 snap-start sm:w-[44%] md:w-[calc((100%-(var(--per)-1)*1.25rem)/var(--per)-0.1px)] xl:w-auto ${toEnd?.[i * 6 + j] ? "max-xl:order-1" : ""}`}>{child}</div>
            ))}
          </div>
        ))}
      </div>
      {(footer || scrollable) && <div className="hidden items-center justify-center gap-3 md:flex lg:max-xl:mt-auto">
        {scrollable && (
          <button type="button" aria-label={prevLabel} disabled={edges.start} onClick={() => go(-1)} className={arrow}>
            <ArrowIcon size={18} className="rotate-180" />
          </button>
        )}
        {footer}
        {scrollable && (
          <button type="button" aria-label={nextLabel} disabled={edges.end} onClick={() => go(1)} className={arrow}>
            <ArrowIcon size={18} />
          </button>
        )}
      </div>}
    </div>
  );
}
