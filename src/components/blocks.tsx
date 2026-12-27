import Link from "next/link";
import Image from "next/image";
import type { Locale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
import { ui } from "@/lib/ui";
import { breadcrumbJsonLd, type Crumb } from "@/lib/schema";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/site";
import JsonLd from "./json-ld";
import {
  BedIcon, BookIcon, BuildingIcon, CameraIcon, CarIcon, CupIcon, DumbbellIcon, ForkIcon, MedicalIcon,
  AppleLogo, ClockIcon, PinIcon, PlayLogo, ScissorsIcon, SearchIcon, ShopIcon, SparkleIcon, TagIcon, ToothIcon,
} from "./icons";
import { SECTION_TITLE } from "./type";

/**
 * Visible breadcrumb trail plus its BreadcrumbList markup. The last crumb is the current page. On a phone and a tablet the
 * title right under it says the same, so there the trail is only the way back, and a first-level page has none.
 * The key is the position alone: a key built from the path ("/mesta/x3") is read by crawlers as an address and returns 404.
 */
export function Breadcrumbs({ lang, crumbs }: { lang: Locale; crumbs: Crumb[] }) {
  const t = ui(lang);
  const all: Crumb[] = [{ name: t.breadcrumbHome, path: "" }, ...crumbs];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(lang, all)} />
      <nav aria-label="Breadcrumb" className={`text-sm font-medium text-muted ${crumbs.length === 1 ? "max-xl:hidden" : ""}`}>
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((c, i) => (
            <li key={i} className={`flex items-center gap-1.5 ${i === all.length - 1 ? "max-xl:hidden" : ""}`}>
              {i > 0 && <span aria-hidden="true">/</span>}
              {i < all.length - 1 ? (
                <Link href={localPath(lang, c.path)} className="-my-2 inline-block py-2 hover:underline max-xl:-my-3 max-xl:py-3">{c.name}</Link>
              ) : (
                <span aria-current="page" className="text-foreground">{c.name}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

/**
 * Section title. Phone: the app's pattern, title on the left and a short "see all" link on the right, a subtitle under both.
 * From `md` up: centred, one size, with the "see all" button under the content instead (see SeeAllLink).
 */
export function SectionHeading({ title, subtitle, subtitleClass = "", href, linkLabel }: { title: React.ReactNode; subtitle?: string; subtitleClass?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 max-md:flex-wrap max-md:gap-y-1 md:mx-auto md:max-w-2xl md:justify-center md:text-center">
      <div className="flex min-w-0 flex-col gap-1 max-md:contents md:items-center md:gap-2">
        <h2 className={`max-md:min-w-0 max-md:flex-1 ${SECTION_TITLE}`}>{title}</h2>
        {subtitle && <p className={`text-sm text-muted max-md:order-last max-md:w-full md:text-base ${subtitleClass}`}>{subtitle}</p>}
      </div>
      {href && linkLabel && (
        <Link href={href} className="-my-2 inline-flex min-h-11 shrink-0 items-center text-sm font-bold text-accent md:hidden">{linkLabel}</Link>
      )}
    </div>
  );
}

/** "See all" as one centred outline button under a section's content; desktop only (phones use the link in the heading). */
export function SeeAllLink({ href, label, className = "" }: { href: string; label: string; className?: string }) {
  return (
    <div className={`flex justify-center max-md:hidden ${className}`}>
      <Link href={href} className="inline-flex min-h-11 items-center rounded-full border border-foreground/15 px-6 text-base font-bold transition hover:border-foreground hover:bg-foreground hover:text-white">{label}</Link>
    </div>
  );
}

/**
 * The two classic black store badges with their logos, a little smaller on a phone so both stand in one row.
 * `tone="light"` adds a thin white edge for dark or red panels; `stack` puts one over the other on an upright tablet.
 */
export function StoreButtons({ tone = "dark", center = false, stack = false }: { tone?: "dark" | "light"; center?: boolean; stack?: boolean }) {
  const cls = `inline-flex h-[52px] items-center gap-2.5 rounded-xl bg-black pl-3.5 pr-5 text-white transition hover:bg-[#1f1f1f] max-sm:h-[46px] max-sm:justify-center max-sm:gap-1.5 max-sm:px-2 max-sm:[&>svg]:h-5 max-sm:[&>svg]:w-5 ${tone === "light" ? "ring-1 ring-white/35" : ""}`;
  const name = "mt-0.5 text-[19px] font-medium tracking-[-0.01em] max-sm:text-[16px]";
  return (
    <div className={`flex flex-wrap gap-2.5 max-sm:grid max-sm:w-full max-sm:grid-cols-2 ${center ? "justify-center" : ""} ${stack ? "md:max-lg:flex-col" : ""}`}>
      <a href={APP_STORE_URL} className={cls} rel="noopener" aria-label="Download on the App Store">
        <AppleLogo size="26" />
        <span className="flex flex-col items-start leading-none"><span className="text-[11px] font-medium max-sm:text-[10px]">Download on the</span><span className={name}>App Store</span></span>
      </a>
      <a href={PLAY_STORE_URL} className={cls} rel="noopener" aria-label="Get it on Google Play">
        <PlayLogo size="24" />
        <span className="flex flex-col items-start leading-none"><span className="text-[10px] font-medium uppercase tracking-[0.04em]">Get it on</span><span className={name}>Google Play</span></span>
      </a>
    </div>
  );
}

/** `sizes` for full-width hero photos: the page's content width on big screens, the viewport below. */
export const HERO_SIZES = "(min-width: 1920px) 1856px, 100vw";

/** The dark top-to-bottom wash over hero photos that keeps white text readable. */
export const HERO_WASH = "absolute inset-0 -z-10 bg-gradient-to-b from-black/35 via-black/45 to-black/60";

/**
 * A town photo behind a coloured panel, washed in the panel's colour so the text stays readable:
 * `red` keeps the brand red (black-and-white photo multiplied into it), `dark` is a plain dark wash.
 */
export function PanelPhoto({ src, tone }: { src: string; tone: "red" | "dark" }) {
  return (
    <>
      <Image src={src} alt="" fill sizes={HERO_SIZES} className={`-z-20 object-cover ${tone === "red" ? "opacity-95 grayscale contrast-125" : "opacity-80"}`} />
      <span aria-hidden="true" className={`absolute inset-0 -z-10 ${tone === "red" ? "bg-accent mix-blend-multiply" : "bg-gradient-to-b from-black/55 via-black/65 to-black/75"}`} />
      {tone === "red" && <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-accent/55 via-accent/15 to-accent/70" />}
    </>
  );
}

export function PartnerCta({ lang }: { lang: Locale }) {
  const t = ui(lang);
  return (
    <section className="mx-auto w-full max-w-[1920px] px-4 md:px-8">
      <Link href={localPath(lang, "/partneri")} className="group relative isolate flex flex-col items-center gap-4 overflow-hidden rounded-card bg-foreground px-6 py-12 text-center text-white md:py-16">
        <PanelPhoto src="/city/postojka.webp" tone="dark" />
        <strong className={`font-bold tracking-[-0.025em] ${SECTION_TITLE}`}>{t.partnerTitle}</strong>
        <span className="max-w-xl text-white/70 md:max-xl:text-balance">{t.partnerBody}</span>
        <span className="mt-3 inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-bold text-white transition group-hover:bg-accent-strong max-xl:min-h-12">{t.partnerCta}</span>
      </Link>
    </section>
  );
}

export function SearchForm({ lang, defaultValue = "", tone = "dark", idSuffix = "" }: { lang: Locale; defaultValue?: string; tone?: "dark" | "light"; idSuffix?: string }) {
  const t = ui(lang);
  // "dark" sits on a photo and needs its own white field; "light" sits on the white page.
  const shell = tone === "light"
    ? "border border-border bg-surface-2 focus-within:border-foreground/40"
    : "bg-white shadow-2xl shadow-black/40 focus-within:ring-4 focus-within:ring-white/40";
  return (
    <form action={localPath(lang, "/prebaruvanje")} method="get" role="search" className={`flex w-full max-w-2xl items-center gap-2 rounded-full p-1.5 pl-5 ${shell}`}>
      <SearchIcon size={20} className="shrink-0 text-muted" />
      <label htmlFor={`q${idSuffix}`} className="sr-only">{t.searchLabel}</label>
      <input
        key={defaultValue}
        id={`q${idSuffix}`}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={t.searchPlaceholder}
        className="min-w-0 flex-1 bg-transparent py-2.5 text-base font-medium text-foreground placeholder:text-muted focus:outline-none max-xl:text-field"
      />
      <button type="submit" className="shrink-0 rounded-full bg-accent px-5 py-3 font-bold text-white transition hover:bg-accent-strong">{t.search}</button>
    </form>
  );
}

/** The page's one content width and side gutter; every section sits in one of these. */
export function Container({ children, className = "", as: Tag = "div", id }: { children: React.ReactNode; className?: string; as?: "div" | "section"; id?: string }) {
  return <Tag id={id} className={`mx-auto w-full max-w-[1920px] px-4 md:px-8 ${className}`}>{children}</Tag>;
}

/** A titled section of a page. `below`: the title and the link it has below a computer instead. */
export function Section({ title, href, linkLabel, below, children, className = "" }: {
  title: string;
  href?: string;
  linkLabel?: string;
  below?: { title: string; href: string };
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Container as="section" className={`flex flex-col gap-5 md:gap-10 ${className}`}>
      <SectionHeading title={below ? <><span className="max-xl:hidden">{title}</span><span className="xl:hidden">{below.title}</span></> : title} href={below?.href ?? href} linkLabel={linkLabel} />
      {children}
      {href && linkLabel && <SeeAllLink href={href} label={linkLabel} className={below && "max-xl:hidden"} />}
      {below && linkLabel && <SeeAllLink href={below.href} label={linkLabel} className="xl:hidden" />}
    </Container>
  );
}

/** Picks the app-style line icon for a category from its slug; anything unknown gets a tag. */
export function categoryIcon(slug: string) {
  const s = slug.toLowerCase();
  const map: [string, typeof TagIcon][] = [
    ["cafe", CupIcon], ["food", ForkIcon], ["sleep", BedIcon], ["beauty", SparkleIcon], ["dental", ToothIcon],
    ["shop", ShopIcon], ["barber", ScissorsIcon], ["fitness", DumbbellIcon], ["book", BookIcon], ["educat", BookIcon],
    ["auto", CarIcon], ["petrol", CarIcon], ["photo", CameraIcon], ["medical", MedicalIcon], ["business", BuildingIcon],
  ];
  return map.find(([key]) => s.includes(key))?.[1] ?? TagIcon;
}

/** One link in a two-column list: icon and name, tall enough for a finger. */
export const MENU_ROW = "flex min-h-[40px] items-center gap-2.5 text-base font-medium leading-tight";

/** The categories as a plain two-column list: the phone's menu and its search window. */
export function CategoryLinks({ lang, categories, label }: { lang: Locale; categories: { id: number; slug: string; name: string }[]; label: string }) {
  return (
    <ul aria-label={label} className="grid grid-cols-2 gap-x-4">
      {categories.map((c) => {
        const Icon = categoryIcon(c.slug);
        return <li key={c.id}><Link href={localPath(lang, `/kategorija/${c.slug}`)} className={MENU_ROW}><Icon size={20} className="shrink-0 text-accent" />{c.name}</Link></li>;
      })}
    </ul>
  );
}

/**
 * Every active category as a small tile: a red line icon in a rounded square, the name (and how many places) under it.
 * On a phone one row you swipe, like the app: the first icon stands under the title and the fifth peeks in. From `sm` up the
 * tiles wrap in centred rows (eight on a tablet, nine on a computer), so any number of categories stays symmetric. On a
 * category page `active` marks it and adds the way back to all places; elsewhere a tablet, which has no link to it in its
 * header, starts with what is open now.
 */
export function CategoryTiles({ lang, categories, active }: {
  lang: Locale;
  categories: { id: number; slug: string; name: string; listingCount?: number }[];
  active?: string;
}) {
  const t = ui(lang);
  const item = "w-[20vw] shrink-0 snap-start sm:w-[88px] md:w-[calc((100%-7*0.5rem)/8-0.1px)] lg:w-[128px] lg:max-xl:w-[calc((100%-7*1.25rem)/8-0.1px)]";
  const link = "group flex flex-col items-center gap-2 text-center text-xs font-medium leading-tight aria-[current]:font-bold md:gap-2.5 md:text-sm";
  const tile = "flex h-14 w-14 items-center justify-center rounded-[16px] transition md:h-[72px] md:w-[72px] md:rounded-[20px] lg:h-[84px] lg:w-[84px] lg:rounded-[22px] md:[&_svg]:h-7 md:[&_svg]:w-7 lg:[&_svg]:h-8 lg:[&_svg]:w-8";
  const on = `${tile} bg-accent text-white group-hover:bg-accent-strong`;
  const off = `${tile} border border-border bg-surface text-accent group-hover:border-accent group-hover:bg-accent-soft`;
  return (
    <nav aria-label={{ mk: "Категории", en: "Categories", el: "Κατηγορίες" }[lang]}>
      <ul className="-mx-4 flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none] max-sm:scroll-px-[max(0px,calc(2.75rem-10vw))] max-sm:px-[max(0px,calc(2.75rem-10vw))] sm:mx-auto sm:max-w-[912px] sm:flex-wrap sm:justify-center sm:gap-x-3 sm:gap-y-6 md:max-w-[1100px] md:gap-x-2 md:gap-y-7 lg:max-w-[1320px] lg:gap-x-5 lg:gap-y-8 sm:overflow-visible sm:pb-0">
        {active ? (
          <li className={item}>
            <Link href={localPath(lang, "/mesta")} className={link}>
              <span className={off}><PinIcon size={24} /></span>
              {t.seeAllPlaces}
            </Link>
          </li>
        ) : (
          <li className={`${item} hidden md:max-xl:block`}>
            <Link href={localPath(lang, "/otvoreno-sega")} className={link}>
              <span className={off}><ClockIcon size={24} /></span>
              {t.nav.openNow}
            </Link>
          </li>
        )}
        {categories.map((c) => {
          const Icon = categoryIcon(c.slug);
          const current = active === c.slug;
          return (
            <li key={c.id} className={`${item} ${current ? "max-sm:hidden" : ""}`}>
              <Link href={localPath(lang, `/kategorija/${c.slug}`)} aria-current={current ? "page" : undefined} className={link}>
                <span className={current ? on : off}><Icon size={24} /></span>
                <span>{c.name}{c.listingCount != null && <span className="block font-medium text-muted max-sm:hidden">{c.listingCount}</span>}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Pill links to a few categories, centred on the photo under the search box; as many rows as they need. */
export function CategoryChips({ lang, categories, label }: { lang: Locale; categories: { id: number; slug: string; name: string }[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap justify-center gap-2">
      {categories.map((c) => (
        <li key={c.id} className="shrink-0">
          <Link href={localPath(lang, `/kategorija/${c.slug}`)} className="inline-flex min-h-11 items-center rounded-full border border-white/55 bg-black/40 px-4 text-sm font-medium text-white transition hover:bg-white hover:text-foreground">{c.name}</Link>
        </li>
      ))}
    </ul>
  );
}
