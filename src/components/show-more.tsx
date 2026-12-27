"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

const never = () => () => {};

/**
 * A long list on a phone: the first `first` items (4 or 12, see globals.css) and a button for the rest, unless only a row or
 * two would be hidden. From `md` up the whole list is there. The choice is kept for the visit, so Back from a place lands on
 * the same spot in the open list.
 */
export default function ShowMore({ first, count, label, children }: { first: 4 | 12; count: number; label: string; children: React.ReactNode }) {
  const key = `gg-more:${usePathname().replace(/^\/(mk|en)(?=\/|$)/, "")}`; // open in one language is open in the other
  const box = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState(false);
  const kept = useSyncExternalStore(never, () => read(key), () => false);
  const open = pressed || kept || count <= first + 4;

  const show = () => {
    setPressed(true);
    keep(key);
    // The button goes away, so the keyboard and screen readers continue from the first new item.
    requestAnimationFrame(() => box.current?.querySelectorAll<HTMLAnchorElement>("li > a")[first]?.focus({ preventScroll: true }));
  };

  return (
    <div ref={box} data-more={open ? undefined : first} className="flex flex-col gap-6">
      {children}
      {!open && (
        <button type="button" onClick={show} className="inline-flex min-h-12 items-center justify-center rounded-full border border-foreground/15 px-6 text-base font-bold transition hover:border-foreground md:hidden">
          {label}
        </button>
      )}
    </div>
  );
}

// Private windows can refuse storage; then the list simply starts closed again.
function read(key: string) {
  try { return sessionStorage.getItem(key) === "1"; } catch { return false; }
}
function keep(key: string) {
  try { sessionStorage.setItem(key, "1"); } catch { /* see above */ }
}
