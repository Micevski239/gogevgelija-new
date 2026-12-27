import Link from "next/link";
import Image from "next/image";
import type { Locale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
import type { BlogCard, EventCard, ListingCard, PromotionCard } from "@/lib/content";
import { dayMonth, eventTime, eventWhen } from "@/lib/dates";
import { imageUrl } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { categoryIcon } from "./blocks";
import { BookIcon, CalendarIcon, TagIcon } from "./icons";
import { DayWord, OpenBadge } from "./live-status";

const GAPS = "[--gap:0.75rem] gap-x-(--gap) gap-y-7 md:[--gap:1.25rem] md:gap-y-9";
const TILE_SIZES = "(min-width: 1536px) 300px, (min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw";
/** Tiles in a `phone="wide"` list: 72% of the page without its side margins. */
export const WIDE_SIZES = TILE_SIZES.replace("50vw", "calc(72vw - 22px)");
const XL: Record<number, string> = { 4: "xl:grid-cols-4", 5: "xl:grid-cols-5", 6: "xl:grid-cols-6" };
const XXL: Record<number, string> = { 5: "2xl:grid-cols-5", 6: "2xl:grid-cols-6", 7: "2xl:grid-cols-7", 8: "2xl:grid-cols-8" };
// Tablets, upright (from `sm`) and lying (from `lg`): how many per row, and what the last tiles get when one would be left alone:
// a 1px margin, so the row above gives it company (3 + 1 becomes 2 + 2).
const UPRIGHT: Record<number, string> = { 1: "sm:[--cols:3]", 2: "sm:[--cols:3]", 3: "sm:[--cols:3]", 4: "sm:[--cols:4]" };
const LYING: Record<number, string> = { 1: "lg:[--cols:4]", 2: "lg:[--cols:4]", 3: "lg:[--cols:4]", 4: "lg:[--cols:4]", 5: "lg:[--cols:5]", 6: "lg:[--cols:3] min-[67rem]:[--cols:6]" };
const UPRIGHT_PAIR: Record<number, string> = { 3: "sm:max-lg:[&>li:nth-last-child(-n+4)]:mx-px", 4: "sm:max-lg:[&>li:nth-last-child(-n+5)]:mx-px" };
const LYING_PAIR: Record<number, string> = { 4: "lg:max-xl:[&>li:nth-last-child(-n+5)]:mx-px", 5: "lg:max-xl:[&>li:nth-last-child(-n+6)]:mx-px" };

/** The first of the options that fills at least half of the last row, or else the one that fills it most. */
function bestColumns(count: number, options: number[]): number {
  const fill = (c: number) => (count % c === 0 ? 1 : (count % c) / c);
  return options.find((c) => fill(c) >= 0.5) ?? options.reduce((best, c) => (fill(c) > fill(best) ? c : best));
}

/** Tablets: full rows first, then a last row that is at least half full. A long list goes four or five in a row, six tiles in one. */
function tabletColumns(count: number): string {
  const pick = (options: number[]) => options.find((c) => count % c === 0) ?? bestColumns(count, options);
  const upright = count <= 4 ? count : count > 16 ? 4 : pick([3, 4]);
  const lying = count <= 6 ? count : pick([5, 4]);
  const alone = (cols: number) => count > cols && count % cols === 1;
  return `${UPRIGHT[upright]} ${LYING[lying]} ${alone(upright) ? UPRIGHT_PAIR[upright] : ""} ${alone(lying) ? LYING_PAIR[lying] : ""}`;
}

/**
 * The one grid for places, events and deals: two per row on a phone, three to five on a tablet, four to six on a computer,
 * however many leave no lonely tile at the end. Four tiles or fewer stand in the middle instead of leaving the row half empty.
 * `phone="row"`: a list under a page's own content, on a phone one row you swipe; "wide" with tiles as wide as on the home page,
 * for events and deals, whose titles are whole sentences. `phone="list"`: one per row there, for tiles with `row`. `oneRow`: from a tablet up too, only as many as fit side by side, for "more like this".
 */
export function TileGrid({ children, count, phone = "tiles", oneRow = false }: { children: React.ReactNode; count: number; phone?: "tiles" | "row" | "wide" | "list"; oneRow?: boolean }) {
  const swipes = (phone === "row" || phone === "wide" || oneRow) && count > 2;
  const onPhone = phone === "list" ? "tiles-list" : swipes ? `tiles-row ${phone === "wide" ? "[--row:72%]" : ""}` : "tiles-pairs";
  if (count <= 4) {
    return <ul className={`tiles ${onPhone} [--cols:2] ${tabletColumns(count)} ${GAPS} sm:[&>li]:max-w-[280px] xl:flex xl:flex-wrap xl:justify-center xl:[&>li]:w-[280px]`}>{children}</ul>;
  }
  if (oneRow) {
    return (
      <ul className={`${onPhone} sm:grid sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 ${count === 5 ? "" : "2xl:grid-cols-6"} ${GAPS} sm:max-lg:[&>li:nth-child(n+4)]:hidden lg:max-xl:[&>li:nth-child(n+5)]:hidden xl:max-2xl:[&>li:nth-child(n+6)]:hidden`}>
        {children}
      </ul>
    );
  }
  const xl = XL[bestColumns(count, [5, 6, 4])];
  const xxl = XXL[bestColumns(count, count <= 8 ? [6, 7, 8, 5] : [6, 7, 5])];
  return <ul className={`tiles ${onPhone} [--cols:2] ${tabletColumns(count)} ${GAPS} xl:grid ${xl} ${xxl}`}>{children}</ul>;
}

/** Where a picture is missing: the icon of what it is, so the box does not look like something that failed to load. */
function NoPicture({ icon: Icon, small = false }: { icon: typeof TagIcon; small?: boolean }) {
  return <span className="absolute inset-0 flex items-center justify-center text-foreground/25"><Icon size={small ? 24 : 44} /></span>;
}

/**
 * One tile for the whole site: the picture, the title and at most two short lines. With `row` it is a line in a list on a
 * phone: a small picture, the name and the badge at the end.
 */
function Tile({ href, img, icon, alt, title, lines, badge, corner, shape = "aspect-square", sizes = TILE_SIZES, priority = false, row = false }: {
  href: string;
  img?: string | null;
  icon: typeof TagIcon;
  alt: string;
  title: string;
  lines: React.ReactNode[];
  badge?: React.ReactNode;
  corner?: React.ReactNode;
  shape?: string;
  sizes?: string;
  priority?: boolean;
  row?: boolean;
}) {
  return (
    <Link href={href} className={`group flex h-full flex-col gap-3 ${row ? "max-sm:flex-row max-sm:items-center max-sm:gap-4 max-sm:py-3" : ""}`}>
      <span className={`relative block overflow-hidden rounded-card bg-surface-2 ${shape} ${row ? "max-sm:w-16 max-sm:shrink-0 max-sm:rounded-thumb" : ""}`}>
        {img ? <Image src={img} alt={alt} fill priority={priority} sizes={row ? sizes.replace(/[^,]+$/, " 72px") : sizes} className="object-cover transition-transform duration-500 ease-out group-hover:scale-105" /> : <NoPicture icon={icon} />}
        {corner}
        {badge && <span className={`absolute bottom-2.5 left-2.5 flex md:bottom-3 md:left-3 ${row ? "max-sm:hidden" : ""}`}>{badge}</span>}
      </span>
      <span className={`flex min-w-0 flex-col gap-1 px-0.5 ${row ? "max-sm:flex-1 max-sm:gap-0.5" : ""}`}>
        <h3 className="line-clamp-3 text-base font-bold leading-snug max-xl:line-clamp-5">{title}</h3>
        {lines.filter(Boolean).map((l, i) => <span key={i} className="text-sm text-muted max-xl:line-clamp-2 xl:truncate">{l}</span>)}
      </span>
      {row && badge && <span className="shrink-0 sm:hidden">{badge}</span>}
    </Link>
  );
}

/** The street alone: every place on the site is in Gevgelija. */
function street(address: string): string {
  return address.replace(/,?\s*(1480\s*)?(Гевгелија|Gevgelija)\s*(1480)?\s*$/i, "").trim() || address;
}

/** A place: photo with its open state, name, then the category or (on a category page) the address. In a list (`row`) and in a row of `small` tiles a phone has room only for "до 01:00". "mixed": the address on a computer, the category below it, for places of different kinds. */
export function PlaceTile({ listing, lang, line = "category", badge, priority, row = false, small = false }: {
  listing: ListingCard;
  lang: Locale;
  line?: "category" | "address" | "mixed";
  badge?: React.ReactNode;
  priority?: boolean;
  row?: boolean;
  small?: boolean;
}) {
  const where = street(listing.address) || listing.category?.name;
  const kind = listing.category?.name ?? street(listing.address);
  return (
    <Tile
      href={localPath(lang, `/mesta/${listing.slug}`)}
      img={imageUrl(listing.image ?? listing.thumbnailImage)}
      icon={categoryIcon(listing.category?.slug ?? "")}
      alt={listing.title}
      title={listing.title}
      lines={[line === "category" ? kind : line === "address" || kind === where ? where : <><span className="max-xl:hidden">{where}</span><span className="xl:hidden">{kind}</span></>]}
      priority={priority}
      row={row}
      corner={listing.featured && <span className={`absolute right-2.5 top-2.5 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white md:right-3 md:top-3 ${row ? "max-sm:hidden" : ""}`}>{ui(lang).featured}</span>}
      badge={badge ?? <OpenBadge open={listing.open} lang={lang} short={row || small} />}
    />
  );
}

/** "до 31 декември": the last day, short enough for one line of a tile. */
const until = (day: Date, lang: Locale) => `${lang === "mk" ? "до" : "until"} ${dayMonth(day, lang)}`; // events and deals have no Greek pages

/** The venue, unless the title already says it ("Astra Band во De Facto"). */
function venueLine(event: EventCard): string | null {
  const place = event.location.trim();
  return place && !event.title.toLowerCase().includes(place.toLowerCase()) ? place : null;
}

/** An event: the poster with its date on it, title, day and hour. `poster` keeps the poster's own upright shape ("small": only on a phone and a tablet);
 *  under a heading that already says the day (`dated={false}`) only the hour and the entry stay. One that already runs for
 *  days has no date on its picture on a phone and a tablet: the day it began says nothing to who comes now. In a list (`row`) a
 *  phone has no room for the date on the picture, so the line says it. `late`: began yesterday and still runs after midnight. */
export function EventTile({ event, lang, poster = false, dated = true, late = false, sizes, row }: { event: EventCard; lang: Locale; poster?: boolean | "small"; dated?: boolean; late?: boolean; sizes?: string; row?: boolean }) {
  const { date } = event;
  const when = !date ? event.dateTime
    : date.end ? (row && !event.running && !event.past ? <><span className="sm:hidden">{eventWhen(date, lang)}</span><span className="max-sm:hidden">{until(date.end, lang)}</span></> : until(date.end, lang))
    : dated ? <><DayWord date={date.date} lang={lang} />{row && <span className="sm:hidden">, {dayMonth(date.date, lang)}</span>}{date.hasTime && `, ${eventTime(date)}`}</>
    : [late && (lang === "mk" ? "синоќа" : "last night"), eventTime(date), event.entryPrice].filter(Boolean).join(", ");
  const [day, month] = date ? dayMonth(date.date, lang).split(" ") : [];
  return (
    <Tile
      href={localPath(lang, `/nastani/${event.slug}`)}
      img={imageUrl(event.image ?? event.thumbnailImage)}
      icon={CalendarIcon}
      alt={event.title}
      title={event.title}
      lines={[when, venueLine(event)]}
      shape={poster === "small" ? "aspect-square max-xl:aspect-[4/5]" : poster ? "aspect-[4/5]" : undefined}
      sizes={sizes}
      row={row}
      corner={date && dated && (
        <span className={`absolute left-2.5 top-2.5 rounded-thumb bg-white px-2.5 py-1.5 text-center leading-none text-foreground md:left-3 md:top-3 ${event.running ? "max-xl:hidden" : row ? "max-sm:hidden" : ""}`}>
          <span className="block text-lg font-bold tabular-nums">{day}</span>
          <span className="block text-xs text-muted">{month.slice(0, 3)}</span>
        </span>
      )}
    />
  );
}

/** A deal: picture, title, where it applies and its last day when it has one. */
export function PromoTile({ promo, lang, sizes, row }: { promo: PromotionCard; lang: Locale; sizes?: string; row?: boolean }) {
  const t = ui(lang);
  return (
    <Tile
      href={localPath(lang, `/promocii/${promo.slug}`)}
      img={imageUrl(promo.image ?? promo.thumbnailImage)}
      icon={TagIcon}
      alt={promo.title}
      title={promo.title}
      sizes={sizes}
      row={row}
      lines={[promo.place, promo.expired ? t.expired : promo.validUntil && until(new Date(`${promo.validUntil}T12:00:00Z`), lang)]}
      badge={promo.discountCode && !promo.expired && <span className="rounded-lg bg-white px-2.5 py-1 text-sm font-bold text-accent max-xl:rounded-full">{t.code} {promo.discountCode}</span>}
    />
  );
}

/**
 * Guides (GuideTile with `row`): on a phone a list with a line between the rows, three side by side on an upright tablet, four from a
 * lying one. `few`: the first four of many, so an upright tablet leaves the fourth out instead of putting it alone in a second row.
 * `count`: a whole list; where its last guide would stand alone, the row above gives it company, as in TileGrid, and one
 * to three guides stand in the middle of the row instead of leaving it half empty.
 */
export function GuideList({ children, few = false, count = 0 }: { children: React.ReactNode; few?: boolean; count?: number }) {
  const upright = count > 3 && count % 3 === 1 ? "md:max-lg:flex md:max-lg:flex-wrap md:max-lg:justify-center md:max-lg:[&>li]:w-[calc((100%-2.5rem)/3-0.1px)] md:max-lg:[&>li:nth-last-child(-n+4)]:mx-px" : "";
  const lying = count > 4 && count % 4 === 1 ? "lg:max-xl:flex lg:max-xl:flex-wrap lg:max-xl:justify-center lg:max-xl:[&>li]:w-[calc((100%-3.75rem)/4-0.1px)] lg:max-xl:[&>li:nth-last-child(-n+5)]:mx-px" : "";
  const short = count > 0 && count < 4 ? "sm:flex sm:flex-wrap sm:justify-center sm:max-md:[&>li]:w-[calc((100%-1.25rem)/2-0.1px)] md:max-lg:[&>li]:w-[calc((100%-2.5rem)/3-0.1px)] lg:[&>li]:w-[calc((100%-3.75rem)/4-0.1px)]" : "";
  return (
    <ul className={`grid gap-x-3 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3 md:gap-y-12 lg:grid-cols-4 max-sm:[&>li+li]:border-t max-sm:[&>li+li]:border-border ${few ? "md:max-lg:[&>li:nth-child(4)]:hidden" : ""} ${upright} ${lying} ${short}`}>
      {children}
    </ul>
  );
}

/**
 * A guide: a wide picture, its title and how long it takes to read. Its titles are whole sentences, so in a list on a phone
 * (`row`) a small picture stands on the left and the title has the room beside it.
 */
export function GuideTile({ post, lang, row = false, sizes = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" }: { post: BlogCard; lang: Locale; row?: boolean; sizes?: string }) {
  const img = imageUrl(post.image ?? post.thumbnailImage);
  return (
    <Link href={localPath(lang, `/blog/${post.slug}`)} className={`group flex h-full flex-col gap-3 ${row ? "max-sm:flex-row max-sm:items-center max-sm:gap-4 max-sm:py-3" : ""}`}>
      <span className={`relative block aspect-square overflow-hidden rounded-card bg-surface-2 md:aspect-[4/3] ${row ? "max-sm:w-24 max-sm:shrink-0 max-sm:rounded-thumb" : ""}`}>
        {img ? <Image src={img} alt={post.title} fill sizes={sizes} className="object-cover transition-transform duration-500 ease-out group-hover:scale-105" /> : <NoPicture icon={BookIcon} />}
      </span>
      <span className="flex min-w-0 flex-col gap-1 px-0.5">
        <h3 className="line-clamp-4 text-base font-bold leading-snug max-sm:line-clamp-5 md:max-xl:line-clamp-6 xl:text-lg">{post.title}</h3>
        <span className="text-sm text-muted">{ui(lang).readMin(post.readTimeMinutes)}</span>
      </span>
    </Link>
  );
}

/** A line in a list: small picture, a title and what matters about it. No box around it; lists put a line between rows. */
function Row({ href, img, icon, tall = false, title, line, end, endClass = "" }: { href: string; img?: string | null; icon: typeof TagIcon; tall?: boolean; title: string; line?: React.ReactNode; end?: React.ReactNode; endClass?: string }) {
  return (
    <Link href={href} className="group flex h-full min-w-0 items-center gap-4 py-3">
      <span className={`relative block w-16 shrink-0 overflow-hidden rounded-thumb bg-surface-2 ${tall ? "aspect-[4/5]" : "aspect-square"}`}>
        {img ? <Image src={img} alt="" fill sizes="96px" className="object-cover" /> : <NoPicture icon={icon} small />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="line-clamp-2 font-bold leading-snug transition group-hover:text-accent max-xl:line-clamp-3">{title}</span>
        {line && <span className="text-sm text-muted max-xl:line-clamp-2 xl:truncate">{line}</span>}
      </span>
      {end && <span className={`shrink-0 ${endClass}`}>{end}</span>}
    </Link>
  );
}

/** `opens` (when it opens next, or null) is for a list that is already called "closed": there a phone and a tablet do not say the same word again, and show this instead of the street. */
export function PlaceRow({ listing, lang, opens }: { listing: ListingCard; lang: Locale; opens?: string | null }) {
  const where = street(listing.address) || listing.category?.name;
  return (
    <Row
      href={localPath(lang, `/mesta/${listing.slug}`)}
      img={imageUrl(listing.thumbnailImage ?? listing.image)}
      icon={categoryIcon(listing.category?.slug ?? "")}
      title={listing.title}
      line={opens ? <><span className="max-xl:hidden">{where}</span><span className="xl:hidden">{opens}</span></> : where}
      end={<OpenBadge open={listing.open} lang={lang} short="lg" />}
      endClass={opens === undefined ? "" : "max-xl:hidden"}
    />
  );
}

/** An event in the day-by-day program (hour and price) or among the past ones (`dated`: its day). One of several days says its last day, and until it begins its first one too. */
export function EventRow({ event, lang, dated = false }: { event: EventCard; lang: Locale; dated?: boolean }) {
  const { date } = event;
  const when = !date ? event.dateTime : date.end ? (event.running || dated ? until(date.end, lang) : eventWhen(date, lang)) : dated ? dayMonth(date.date, lang) : eventTime(date);
  return (
    <Row
      href={localPath(lang, `/nastani/${event.slug}`)}
      img={imageUrl(event.thumbnailImage ?? event.image)}
      icon={CalendarIcon}
      tall
      title={event.title}
      line={[when, venueLine(event), !dated && event.entryPrice].filter(Boolean).join(", ")}
    />
  );
}
