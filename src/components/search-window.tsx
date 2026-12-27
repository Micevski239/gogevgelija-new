"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useTransition } from "react";
import type { Locale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
import { ui } from "@/lib/ui";
import { CategoryLinks, MENU_ROW } from "./blocks";
import { CloseIcon, InfoIcon, SearchIcon } from "./icons";

type Cat = { id: number; slug: string; name: string };

const copy = {
  mk: { search: "Пребарај", placeholder: "Ресторан, кафе, хотел, настан…", guide: "Водич за Гевгелија", categories: "Категории" },
  en: { search: "Search", placeholder: "Restaurant, café, hotel, event…", guide: "Gevgelija visitor guide", categories: "Categories" },
  el: { search: "Αναζήτηση", placeholder: "Εστιατόριο, καφέ, ξενοδοχείο…", guide: "Οδηγός επισκέπτη", categories: "Κατηγορίες" },
};

/**
 * Search over the page: the field, and the ways in that need no typing. On a phone it stands at the top, above the
 * keyboard, and shows only the categories and the guide, because the rest is in the bottom bar. A native <dialog>, so the page behind
 * is out of reach and Esc or the phone's Back closes it.
 */
export default function SearchWindow({ lang, categories, wanted, onClose }: { lang: Locale; categories: Cat[]; wanted: Cat[]; onClose: () => void }) {
  const t = ui(lang);
  const c = copy[lang];
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pressedOutside = useRef(false);
  const sent = useRef(false);
  const [going, go] = useTransition();

  // Runs inside the tap that opened the window; only then does a phone bring up its keyboard.
  useLayoutEffect(() => {
    const d = dialog.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  // The window stays until the results are there. A second search from the results page keeps the same path, so the path alone cannot tell.
  useEffect(() => {
    if (sent.current && !going) onClose();
  }, [going, onClose]);

  const links = [
    { href: localPath(lang, "/otvoreno-sega"), label: t.nav.openNow },
    { href: localPath(lang, "/nastani"), label: t.nav.events },
    { href: localPath(lang, "/promocii"), label: t.nav.promotions },
    { href: localPath(lang, "/vodic"), label: c.guide },
    ...categories.map((cat) => ({ href: localPath(lang, `/kategorija/${cat.slug}`), label: cat.name })),
  ];

  return (
    <dialog
      ref={dialog}
      aria-label={c.search}
      data-lenis-prevent
      onClose={(e) => { if (!e.currentTarget.open) onClose(); }}
      onPointerDown={(e) => { pressedOutside.current = !panel.current?.contains(e.target as Node); }}
      onClick={(e) => { if (pressedOutside.current || (e.target as Element).closest("a")) onClose(); }}
      className="pointer-events-auto fixed inset-0 h-full max-h-none w-full max-w-none bg-black/45 text-foreground backdrop-blur-sm backdrop:bg-transparent"
    >
      <div className="flex items-start justify-center px-3 pt-3 max-md:px-4 max-md:pt-2.5 md:pt-[12vh]">
        <div ref={panel} className="w-full max-w-2xl overflow-hidden rounded-card bg-white text-foreground shadow-2xl">
          <form
            action={localPath(lang, "/prebaruvanje")}
            onSubmit={(e) => {
              e.preventDefault();
              const q = new FormData(e.currentTarget).get("q")?.toString().trim();
              if (!q) return;
              sent.current = true;
              go(() => router.push(localPath(lang, `/prebaruvanje?q=${encodeURIComponent(q)}`)));
            }}
            aria-busy={going}
            className="flex items-center gap-3 border-b border-border px-5 transition max-md:pr-2.5 max-md:aria-busy:opacity-50"
          >
            <SearchIcon size={22} className={`shrink-0 text-accent max-md:hidden ${going ? "animate-pulse" : ""}`} />
            <label htmlFor="site-search" className="sr-only">{c.search}</label>
            <input id="site-search" name="q" autoFocus autoComplete="off" enterKeyHint="search" placeholder={c.placeholder} className="peer h-16 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted max-md:text-field" />
            {/* From the first letter on, for who put the keyboard away. */}
            <button type="submit" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-white peer-placeholder-shown:hidden xl:hidden"><SearchIcon size={20} /><span className="sr-only">{c.search}</span></button>
            <button type="button" onClick={onClose} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2 max-xl:h-11 max-xl:w-11"><CloseIcon size={18} /><span className="sr-only">{t.close}</span></button>
          </form>
          <div className="px-5 py-3 md:hidden">
            <CategoryLinks lang={lang} categories={wanted} label={c.categories} />
            <Link href={localPath(lang, "/vodic")} className={`${MENU_ROW} mt-2 border-t border-border pt-2`}><InfoIcon size={20} className="shrink-0 text-accent" />{c.guide}</Link>
          </div>
          <div className="p-5 max-md:hidden">
            <ul className="flex flex-wrap gap-2">
              {links.map((l) => (
                <li key={l.href}><Link href={l.href} className="inline-flex min-h-10 items-center rounded-full border border-border px-4 text-sm font-medium transition hover:border-accent hover:text-accent max-xl:min-h-11">{l.label}</Link></li>
              ))}
              {wanted.filter((cat) => !categories.includes(cat)).map((cat) => (
                <li key={cat.id} className="xl:hidden"><Link href={localPath(lang, `/kategorija/${cat.slug}`)} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-medium">{cat.name}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </dialog>
  );
}
