import Link from "next/link";
import Image from "next/image";
import type { Locale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
import { homeCopy } from "@/lib/home-copy";
import { BORDER_CAMERAS_URL } from "@/lib/site";
import { CategoryChips, Container, HERO_WASH, PanelPhoto, SearchForm, SectionHeading, StoreButtons } from "./blocks";
import AppQr from "./app-qr";
import PhotoByDevice from "./photo-by-device";
import { GuideTile } from "./tiles";
import { BedIcon, CameraIcon, ForkIcon, InfoIcon, ShopIcon, ToothIcon } from "./icons";
import type { BlogCard } from "@/lib/content";
import { placesCount } from "@/lib/visitor-guide";

/** App download: one centred red panel, real screens from the app with the home screen in the middle. */
export function AppShowcase({ lang }: { lang: Locale }) {
  const c = homeCopy(lang);
  const screens = [
    { src: "/screens/events.webp", side: true },
    { src: "/screens/home.webp", side: false },
    { src: "/screens/tourism.jpg", side: true },
  ];
  return (
    <Container as="section">
      <div className="relative isolate flex flex-col items-center overflow-hidden rounded-card bg-accent px-6 pt-12 text-center text-white md:px-14 md:pt-16">
        <PanelPhoto src="/city/zeleznicka.webp" tone="red" />
        <h2 className="max-w-3xl text-xl md:text-4xl">{c.appTitle}</h2>
        <p className="mt-3 max-w-xl text-base text-white/85 md:mt-4">{c.appBody}</p>
        <div className="mt-6 flex flex-col items-center gap-8 md:mt-8 md:flex-row">
          <StoreButtons tone="light" center />
          <AppQr label={c.appQr} />
        </div>
        <div className="mt-10 flex w-full items-end justify-center gap-4 md:mt-12 md:gap-5">
          {screens.map((s) => (
            <div key={s.src} className={`w-[56%] max-w-[200px] rounded-t-[32px] bg-black p-2 pb-0 ${s.side ? "hidden md:block" : ""}`}>
              <Image src={s.src} alt={s.side ? "" : c.appScreensAlt} width={1080} height={2340} sizes="240px" className={`w-full rounded-t-[24px] object-cover object-top ${s.side ? "h-[300px]" : "h-[250px] md:h-[370px]"}`} />
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}

/**
 * The home hero: one photo panel with everything centred on it: the title, one line, the search and a few
 * categories. What is open right now has its own section further down, so it is not repeated here.
 */
export function HomeHero({ lang, chips }: { lang: Locale; chips: { id: number; slug: string; name: string }[] }) {
  const c = homeCopy(lang);
  return (
    <Container className="md:-mt-20 md:pt-8 xl:pt-[16px]">
      {/* Exactly the first screen: viewport minus the gaps above and below. On a phone it starts right under the white bar (56px) and ends
          above the tab bar, with as much white under it as beside it (15px).
          On a tablet the white above the photo is as wide as the white beside it, on a lying tablet also the white under it.
          On an upright tablet two thirds of it, so the categories show that the page goes on. */}
      <div className="relative isolate flex min-h-[max(26rem,calc(100svh_-_71px_-_var(--tabbar)))] flex-col items-center justify-center overflow-hidden rounded-card bg-foreground px-4 pb-14 pt-14 text-center text-white md:h-[max(32rem,calc(100svh_-_61px))] xl:h-[max(32rem,calc(100svh_-_32px))] md:min-h-0 md:px-16 md:max-lg:px-12 md:pb-28 md:pt-14 md:max-xl:portrait:h-[max(32rem,68svh)] md:low:h-auto md:low:pb-10 md:low:pt-20">
        {/* A phone gets the upright middle of the photo: a tall box would blow up a strip of the wide one. */}
        <PhotoByDevice src="/city/pruga.webp" phone="/city/pruga-phone.webp" sizes="100vw" phoneSizes="70vw" className="-z-20 object-cover object-[50%_60%]" />
        <div aria-hidden="true" className={HERO_WASH} />
        <h1 className="max-w-4xl text-3xl md:text-5xl lg:text-6xl md:low:text-3xl">{c.heroTitle}</h1>
        <p className="mt-4 max-w-xl text-base font-medium text-white/80 md:mt-5 md:text-base md:text-lg">{c.heroBody}</p>
        <div className="mt-6 flex w-full justify-center md:mt-8">
          <SearchForm lang={lang} idSuffix="-hero" />
        </div>
        <div className="mt-4 w-full md:mt-5">
          <CategoryChips lang={lang} categories={chips} label={c.chipsLabel} />
        </div>
      </div>
    </Container>
  );
}

/**
 * The visitor guide on the home page: the three guides as photo cards, six topic tiles, one button to the full guide page.
 * A phone has every category a little higher on the same page, so there only the two topics that are not one stay.
 */
export function TourGuide({ lang, guides, counts }: { lang: Locale; guides: BlogCard[]; counts: Record<string, number> }) {
  const c = homeCopy(lang);
  const el = lang === "el";
  const count = (slug: string) => (counts[slug] ? placesCount(counts[slug], lang) : null);
  const tiles = [
    { href: BORDER_CAMERAS_URL, label: c.borderLive, sub: c.tourCamerasSub, icon: CameraIcon, external: true },
    { href: localPath(lang, "/kategorija/sleep-rest"), label: c.tourStay, sub: count("sleep-rest"), icon: BedIcon, category: true },
    { href: localPath(lang, "/kategorija/food"), label: c.tourFood, sub: count("food"), icon: ForkIcon, category: true },
    { href: localPath(lang, "/kategorija/dental-clinic"), label: c.tourDental, sub: count("dental-clinic"), icon: ToothIcon, category: true },
    { href: localPath(lang, "/kategorija/shopping-mall"), label: c.tourShop, sub: count("shopping-mall"), icon: ShopIcon, category: true },
    // Greek has no visitor guide page; its sixth tile opens the guide written for visitors from Greece.
    { href: localPath(lang, el ? "/blog/gevgelija-for-visitors-from-greece" : "/vodic#prakticno"), label: c.tourPractical, sub: c.tourPracticalSub, icon: InfoIcon },
  ];
  const all = localPath(lang, el ? "/blog" : "/vodic");
  return (
    <Container as="section" className="flex flex-col gap-5 md:gap-10">
      <SectionHeading title={<>{c.tourTitle}<span className="max-md:hidden"> {c.tourTitleCity}</span></>} subtitle={c.tourBody} subtitleClass="max-md:hidden" href={all} linkLabel={c.tourAll} />
      {guides.length > 0 && (
        <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:justify-center md:gap-5 md:overflow-visible md:px-0 xl:grid xl:grid-cols-3 xl:gap-6">
          {guides.map((p) => (
            <li key={p.id} className={`${guides.length === 1 ? "w-full" : "w-[72%]"} shrink-0 snap-start sm:w-[44%] md:w-[calc((100%-2.5rem)/3)] xl:w-auto`}>
              <GuideTile post={p} lang={lang} sizes="(min-width: 768px) 33vw, calc(72vw - 22px)" />
            </li>
          ))}
        </ul>
      )}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-6 xl:gap-4">
        {tiles.map((t) => (
          <li key={t.label} className={t.category ? "max-md:hidden" : ""}>
            <a href={t.href} rel={t.external ? "noopener" : undefined} className="flex h-full min-h-[96px] flex-col items-center justify-center gap-1.5 rounded-card border border-border bg-surface px-2 py-4 text-center transition hover:border-accent hover:bg-accent-soft md:min-h-[112px] md:gap-2 md:py-5 max-xl:justify-start">
              <t.icon size={26} className="text-accent" />
              <span className="text-base font-medium leading-tight">{t.label}</span>
              {t.sub && <span className="text-xs text-muted max-md:text-balance">{t.sub}</span>}
            </a>
          </li>
        ))}
      </ul>
      <div className="hidden justify-center md:flex">
        <Link href={all} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 text-base font-bold text-white transition hover:bg-accent-strong">{c.tourOpen}</Link>
      </div>
    </Container>
  );
}
