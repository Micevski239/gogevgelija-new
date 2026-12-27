"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { Locale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
import { BORDER_CAMERAS_URL } from "@/lib/site";
import { ui } from "@/lib/ui";
import { CategoryLinks, MENU_ROW, StoreButtons } from "./blocks";
import { BookIcon, BuildingIcon, CameraIcon, InfoIcon } from "./icons";

const copy = {
  mk: { city: "Гевгелија", guide: "Водич за Гевгелија" },
  en: { city: "Gevgelija", guide: "Gevgelija guide" },
  el: { city: "Γευγελή", guide: "Οδηγός επισκέπτη" },
};

/**
 * The phone's menu: one screen between the header and the bottom bar. It holds what the bar does not have: the languages (`children`), the categories,
 * the guides, the page for businesses and the app. Places, events, deals and "open now" stay under the thumb in the bar.
 */
export default function PhoneMenu({ lang, categories, onClose, children }: { lang: Locale; categories: { id: number; slug: string; name: string }[]; onClose: () => void; children: React.ReactNode }) {
  const t = ui(lang);
  const c = copy[lang];
  const more = [
    { href: localPath(lang, "/vodic"), label: c.guide, icon: InfoIcon },
    { href: localPath(lang, "/blog"), label: { mk: "Сите водичи", en: "All guides", el: "Όλοι οι οδηγοί" }[lang], icon: BookIcon },
    { href: BORDER_CAMERAS_URL, label: t.borderCams, icon: CameraIcon },
    { href: localPath(lang, "/partneri"), label: t.nav.business, icon: BuildingIcon },
  ];

  // The page under the menu is out of reach until it closes. What closes it: any link, also one in the bottom bar that leads to the
  // page already open; Back on Android; a screen that got wider, because a tablet or a turned phone has no menu at all.
  useEffect(() => {
    const under = document.querySelectorAll<HTMLElement>("#main, footer");
    under.forEach((el) => { el.inert = true; });
    const onClick = (e: MouseEvent) => { if ((e.target as Element).closest("a")) onClose(); };
    document.addEventListener("click", onClick);
    const Watcher = (window as Window & { CloseWatcher?: new () => EventTarget & { destroy(): void } }).CloseWatcher;
    const back = Watcher && new Watcher();
    back?.addEventListener("close", onClose);
    const wide = window.matchMedia("(min-width: 768px)");
    wide.addEventListener("change", onClose);
    return () => {
      under.forEach((el) => { el.inert = false; });
      document.removeEventListener("click", onClick);
      back?.destroy();
      wide.removeEventListener("change", onClose);
    };
  }, [onClose]);

  return (
    <nav id="mobile-menu" aria-label={t.menu} data-lenis-prevent className="pointer-events-auto fixed inset-x-0 bottom-(--tabbar) top-0 flex flex-col gap-2 overflow-y-auto overscroll-contain bg-white px-4 pb-3 pt-[60px] text-foreground md:hidden">
      {children}
      <section>
        <h2 className="pb-1 text-lg leading-tight">{t.nav.places}</h2>
        <CategoryLinks lang={lang} categories={categories} label={t.nav.places} />
      </section>
      <section className="border-t border-border pt-3">
        <h2 className="pb-1 text-lg leading-tight">{c.city}</h2>
        <ul className="grid grid-cols-2 gap-x-4">
          {more.map((l) => (
            <li key={l.href}><Link href={l.href} className={MENU_ROW}><l.icon size={20} className="shrink-0 text-accent" />{l.label}</Link></li>
          ))}
        </ul>
      </section>
      <section className="border-t border-border pt-4"><StoreButtons /></section>
    </nav>
  );
}
