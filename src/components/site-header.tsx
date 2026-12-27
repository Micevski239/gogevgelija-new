"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LOCALE_COOKIE, locales, type Locale } from "@/lib/i18n";
import { hasGreek, localPath } from "@/lib/greek-pages";
import { wantedFirst } from "@/lib/category-order";
import { ui } from "@/lib/ui";
import { CloseIcon, MenuIcon, SearchIcon } from "./icons";
import PhoneMenu from "./phone-menu";
import SearchWindow from "./search-window";

function onScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  window.addEventListener("resize", cb);
  return () => { window.removeEventListener("scroll", cb); window.removeEventListener("resize", cb); };
}

type Cat = { id: number; slug: string; name: string; listingCount: number };

const copy = {
  mk: { places: "Места", events: "Настани", deals: "Промоции", guide: "Водич", search: "Пребарај" },
  en: { places: "Places", events: "Events", deals: "Deals", guide: "Guide", search: "Search" },
  el: { places: "Μέρη", events: "Εκδηλώσεις", deals: "Προσφορές", guide: "Οδηγοί", search: "Αναζήτηση" },
};

/** The same page in another language. Greek has only some pages: from any other page its button leads to the Greek home page. */
const inLanguage = (l: Locale, rest: string) => (l === "el" && !hasGreek(rest) ? "/el" : `/${l}${rest}`);

/**
 * The site header. On a phone a plain white bar: the menu, the name in the middle, search; the main links are in the bottom bar
 * and the languages in the menu. From `md` up a white tab with the name, the four links and the languages: on the home page cut into
 * the top of the hero photo (soft inverted corners), once the photo is scrolled past and on every other page hanging from a thin
 * white strip. Below 1280px, where nobody has ⌘K, the tab also has a magnifier.
 */
export default function SiteHeader({ lang, categories }: { lang: Locale; categories: Cat[] }) {
  const t = ui(lang);
  const c = copy[lang];
  const router = useRouter();
  const pathname = usePathname() ?? `/${lang}`;
  const rest = pathname.startsWith(`/${lang}`) ? pathname.slice(lang.length + 1) : pathname;
  const isHome = rest === "" || rest === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  // The scrolled header slides in a little after the home tab has gone, so the two never pop at the same spot.
  const pastTab = useSyncExternalStore(onScroll, () => window.scrollY > 140, () => false);
  // The phone's bar and the page start as one white; the shadow comes only when something passes under it.
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > 4, () => false);

  // Close everything on navigation.
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setMenuOpen(false); setSearchOpen((v) => !v); }
      if (e.key === "Escape" && document.getElementById("mobile-menu")) { setMenuOpen(false); menuButton.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = searchOpen ? "hidden" : "";
  }, [searchOpen]);

  // Remembers the language; on the results page the word that was searched for goes along. A phone and a tablet keep their place on the page: the buttons are always there.
  const pickLang = (l: Locale) => (e: React.MouseEvent) => {
    document.cookie = `${LOCALE_COOKIE.name}=${l}; path=/; max-age=${LOCALE_COOKIE.maxAge}; samesite=lax`;
    const query = window.location.search;
    const stay = window.matchMedia("(max-width: 1279px)").matches;
    if ((!query && !stay) || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const to = inLanguage(l, rest);
    router.push(to === `/${l}${rest}` ? `${to}${query}` : to, { scroll: !stay });
  };

  const active = (href: string) => rest === href || rest.startsWith(`${href}/`);
  const sorted = [...categories].sort((a, b) => b.listingCount - a.listingCount);
  const searchButton = (className: string) => (
    <button type="button" onClick={() => { setMenuOpen(false); setSearchOpen(true); }} className={`${ROUND} ${className}`}>
      <SearchIcon size={20} />
      <span className="sr-only">{c.search}</span>
    </button>
  );
  const tab = {
    lang,
    rest,
    menuLabel: t.menu,
    langLabel: t.language,
    pickLang,
    search: searchButton("xl:hidden"),
    links: [
      { href: "/mesta", label: c.places, on: active("/mesta") || rest.startsWith("/kategorija") || rest.startsWith("/otvoreno-sega") },
      { href: "/nastani", label: c.events, on: active("/nastani") },
      { href: "/promocii", label: c.deals, on: active("/promocii") },
      // The visitor guide page has no Greek version; the Greek guides are the list at /blog.
      { href: lang === "el" ? "/blog" : "/vodic", label: c.guide, on: rest.startsWith("/vodic") || rest.startsWith("/blog") },
    ],
  };

  return (
    <div className="contents">
      {isHome && <NotchBar {...tab} />}
      <div className="pointer-events-none sticky top-0 z-40 h-[56px] md:h-20">
        <ScrollTab visible={!isHome || pastTab} {...tab} />
        <header className={`pointer-events-auto absolute inset-x-0 top-0 z-10 flex h-[56px] items-center justify-between bg-white px-[7px] text-foreground transition-shadow duration-300 md:hidden ${scrolled ? "shadow-[0_6px_18px_rgba(17,17,17,0.08)]" : ""}`}>
          <button ref={menuButton} type="button" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-controls="mobile-menu" className={ROUND}>
            {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            <span className="sr-only">{menuOpen ? t.close : t.menu}</span>
          </button>
          <Link href={`/${lang}`} className="flex h-11 items-center px-3 text-lg font-bold tracking-[-0.01em]">GoGevgelija</Link>
          {searchButton("")}
        </header>

        {menuOpen && (
          <PhoneMenu lang={lang} categories={sorted} onClose={closeMenu}>
            <div role="group" aria-label={t.language} className="grid grid-cols-3 gap-2 text-base font-medium">
              {locales.map((l) => (
                <Link key={l} href={inLanguage(l, rest)} hrefLang={l} lang={l} onClick={pickLang(l)} aria-current={l === lang ? "true" : undefined} className={`flex h-11 items-center justify-center rounded-full ${l === lang ? "bg-foreground text-white" : "bg-surface-2"}`}>{LANG[l].name}</Link>
              ))}
            </div>
          </PhoneMenu>
        )}
        {searchOpen && <SearchWindow lang={lang} categories={sorted.slice(0, 8)} wanted={wantedFirst(sorted).slice(0, 8)} onClose={closeSearch} />}
      </div>
    </div>
  );
}

const ROUND = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition hover:bg-surface-2";
const LANG: Record<Locale, { short: string; name: string }> = { mk: { short: "МК", name: "Македонски" }, en: { short: "EN", name: "English" }, el: { short: "ΕΛ", name: "Ελληνικά" } };

/** Left and right S-curves that join a tab to the edge above it (the photo's top edge, or the top strip). `at`: where that edge is and how far down they go. */
function SideCurves({ at }: { at: string }) {
  const side = `absolute w-12 lg:w-24 ${at}`;
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 96 64" preserveAspectRatio="none" className={`right-full translate-x-[1px] ${side}`}><path fill="#fff" d="M0 0C48 0 44 64 96 64V0Z" /></svg>
      <svg aria-hidden="true" viewBox="0 0 96 64" preserveAspectRatio="none" className={`left-full -translate-x-[1px] ${side}`}><path fill="#fff" d="M96 0C48 0 52 64 0 64V0Z" /></svg>
    </>
  );
}

type TabProps = { lang: Locale; rest: string; links: { href: string; label: string; on: boolean }[]; search: React.ReactNode; menuLabel: string; langLabel: string; pickLang: (l: Locale) => (e: React.MouseEvent) => void };

/**
 * What goes in the tab: the name, the four links, search (below 1280px) and the languages, one typeface, thin dividers between.
 * The links and buttons have their own room for a finger, so below 1280px the margins here even it out: as much white before
 * the name as after the last item, and the same on both sides of a divider.
 */
function TabContent({ lang, rest, links, search, menuLabel, langLabel, pickLang }: TabProps) {
  const divider = (gap: string) => <span aria-hidden="true" className={`h-5 w-px bg-border xl:mx-4 ${gap}`} />;
  return (
    <>
      <Link href={`/${lang}`} className="flex shrink-0 items-center pl-3 text-lg font-bold tracking-[-0.01em] max-xl:h-11">GoGevgelija</Link>
      {divider("ml-[13px] mr-1.5 lg:ml-[22px] lg:mr-[9px]")}
      <nav aria-label={menuLabel} className="flex items-center gap-0.5 whitespace-nowrap">
        {links.map((l) => (
          <Link key={l.href} href={localPath(lang, l.href)} aria-current={l.on ? "page" : undefined} className={`inline-flex h-10 items-center gap-1 rounded-full px-2 text-base font-medium transition max-xl:h-11 lg:px-3.5 ${l.on ? "bg-foreground text-white" : "hover:bg-surface-2"}`}>{l.label}</Link>
        ))}
      </nav>
      {divider("ml-1.5 mr-0.5 lg:ml-[9px] lg:mr-[11px]")}
      {search}
      <div role="group" aria-label={langLabel} className="flex items-center text-sm font-medium">
        {locales.map((l) => (
          <Link
            key={l}
            href={inLanguage(l, rest)}
            hrefLang={l}
            onClick={pickLang(l)}
            aria-current={l === lang ? "true" : undefined}
            className={`flex h-10 min-w-9 items-center justify-center px-2 uppercase transition max-xl:h-11 max-xl:min-w-11 ${l === lang ? "" : "text-muted hover:text-foreground"}`}
          >
            {LANG[l].short}
          </Link>
        ))}
      </div>
    </>
  );
}

/**
 * The home header: one white tab hanging from the top of the page into the hero photo, everything in one typeface
 * (Poppins has no Cyrillic, so everything uses Roboto). The photo itself carries no text up top. Below 1280px the white above
 * the photo is as wide as the white beside it.
 */
function NotchBar(props: TabProps) {
  return (
    <header className="pointer-events-auto absolute inset-x-0 top-0 z-40 hidden md:block">
      <div className="relative mx-auto h-[80px] max-w-[1920px]">
        <div className="absolute left-1/2 top-0 flex h-full w-max -translate-x-1/2 items-center bg-white px-2 text-foreground xl:pt-[16px]">
          <SideCurves at="top-[29px] h-[51px] xl:top-[15px] xl:h-[65px]" />
          <TabContent {...props} />
        </div>
      </div>
    </header>
  );
}

const TAB_SHADOW = "drop-shadow-[0_10px_18px_rgba(17,17,17,0.10)]";

/**
 * The header once the home tab has scrolled away, and on every other page: a thin white strip across the top with the
 * same tab hanging from it on soft S-curves, and one soft shadow under the whole shape.
 */
function ScrollTab({ visible, ...props }: TabProps & { visible: boolean }) {
  return (
    <header
      aria-hidden={!visible}
      inert={!visible}
      className={`absolute inset-x-0 top-0 z-10 hidden transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:block ${TAB_SHADOW} ${
        visible ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-[80px] opacity-0"
      }`}
    >
      <div className="h-[10px] w-full bg-white" />
      <div className="absolute left-1/2 top-0 flex h-[62px] w-max -translate-x-1/2 items-center bg-white px-2 pt-[10px] text-foreground">
        <SideCurves at="top-[9px] h-[53px]" />
        <TabContent {...props} />
      </div>
    </header>
  );
}
