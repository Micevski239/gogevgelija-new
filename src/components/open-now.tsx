"use client";

import type { Locale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
import type { ListingCard } from "@/lib/content";
import { homeCopy } from "@/lib/home-copy";
import { closingMinutes, dayLabel, nextOpening, openNow, openState, opensText, skopjeNow, type OpenRule, type OpenState } from "@/lib/hours";
import { ui } from "@/lib/ui";
import { useNow } from "@/lib/use-now";
import { Container } from "./blocks";
import LiveClock from "./live-clock";
import { EmptyState, PageHero } from "./page-ui";
import ShowMore from "./show-more";
import { PlaceRow, PlaceTile, TileGrid } from "./tiles";
import { SMALL_TITLE } from "./type";

/** "5 места, 3 се отворени сега" on a category page. Until the browser's clock is read it only says how many places. */
export function PlacesOpenLine({ rules, total, lang }: { rules: OpenRule[]; total: number; lang: Locale }) {
  const now = useNow();
  const at = now && skopjeNow(now);
  const open = at ? rules.filter((r) => openNow(r, at)?.open).length : null;
  const places = `${total} ${{ mk: total === 1 ? "место" : "места", en: total === 1 ? "place" : "places", el: total === 1 ? "μέρος" : "μέρη" }[lang]}`;
  if (open == null || rules.length === 0) return <p className="font-medium">{places}</p>;
  const openText = {
    mk: open === 0 ? "сега ниедно не е отворено" : open === 1 ? "1 е отворено сега" : `${open} се отворени сега`,
    en: open === 0 ? "none open now" : `${open} open now`,
    el: open === 0 ? "κανένα δεν είναι ανοιχτό τώρα" : open === 1 ? "1 είναι ανοιχτό τώρα" : `${open} είναι ανοιχτά τώρα`,
  }[lang];
  return <p className="font-medium">{places}, {openText}</p>;
}

function minutesLeft(until: string | null, now: number): number | null {
  if (!until) return null;
  const [h, m] = until.split(":").map(Number);
  let end = h * 60 + m;
  if (end <= now) end += 24 * 60;
  return end - now;
}

/** Until when a place is open; yellow within its last hour. Without an hour it looks as the badge does everywhere else (OpenBadge). */
function ClosingBadge({ open, now, lang, className = "" }: { open: OpenState; now: number; lang: Locale; className?: string }) {
  const c = homeCopy(lang);
  const left = minutesLeft(open.until, now);
  const soon = !open.allDay && left != null && left <= 60;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${soon ? "bg-amber-100 text-amber-800" : "bg-open-soft text-open"} ${className}`}>
      {open.allDay ? c.allDay : soon ? c.closesIn(left) : open.until ? c.until(open.until) : <><span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-open xl:hidden" />{c.openNoTime}</>}
    </span>
  );
}

/** The badge of one place. Many are set to open by hand; a phone and a tablet then still say the closing hour from their working hours. */
function UntilBadge({ listing, open, now, lang }: { listing: ListingCard; open: OpenState; now: ReturnType<typeof skopjeNow>; lang: Locale }) {
  const hours = open.until || open.allDay ? null : openState(listing.hours, now);
  if (!hours?.open) return <ClosingBadge open={open} now={now.minutes} lang={lang} />;
  return <><ClosingBadge open={open} now={now.minutes} lang={lang} className="max-xl:hidden" /><ClosingBadge open={hours} now={now.minutes} lang={lang} className="xl:hidden" /></>;
}

/** "Отвора утре во 08:00"; nothing for a place closed by hand, which has no known hour. */
function opensLine(listing: ListingCard, now: ReturnType<typeof skopjeNow>, lang: Locale): string | null {
  const next = listing.open?.manual === false ? null : nextOpening(listing.hours, now);
  return next && opensText(next, lang);
}

/**
 * The "open now" page: the hour, the count and both lists all follow one clock, the visitor's.
 * `builtAt` is only for the first render, so the cached HTML and the browser agree before it takes over.
 */
export function OpenNow({ listings, builtAt, lang, breadcrumbs }: { listings: ListingCard[]; builtAt: Date; lang: Locale; breadcrumbs: React.ReactNode }) {
  const t = ui(lang);
  const mk = lang === "mk";
  const now = skopjeNow(useNow() ?? builtAt);
  const places = listings.flatMap((listing) => {
    const open = openNow(listing.open, now);
    return open ? [{ listing, open }] : [];
  });
  // Latest closing first: the question is usually "what's still open later?"
  const open = places.filter((p) => p.open.open).sort((a, b) => closingMinutes(b.listing.hours, now) - closingMinutes(a.listing.hours, now));
  const closed = places.filter((p) => !p.open.open);

  return (
    <>
      <Container className="flex flex-col gap-5 pt-3 md:pt-6">
        {breadcrumbs}
        <PageHero
          src="/city/zname.webp"
          position="50% 86%"
          plainOnPhone
          title={mk ? "Што е отворено сега во Гевгелија" : "What’s open now in Gevgelija"}
          lead={<>{dayLabel(now.day, lang)}, <LiveClock initial={builtAt} className="tabular-nums" /><span className="xl:hidden">{mk ? " по време во Гевгелија" : " Gevgelija time"}</span>. {mk ? (open.length === 1 ? "Отворено е 1 место." : `Отворени се ${open.length} места.`) : `${open.length} ${open.length === 1 ? "place is" : "places are"} open.`}</>}
        />
      </Container>

      <Container as="section" className="flex flex-col gap-5 max-md:-mt-8 md:gap-8 md:max-xl:-mt-11">
        <h2 className="sr-only">{mk ? "Отворени места" : "Open places"}</h2>
        {open.length > 0 ? (
          <>
            <p className="text-muted md:text-center">{mk ? "Први се местата што работат најдолго." : "Places that stay open longest come first."}</p>
            <ShowMore first={12} count={open.length} label={mk ? `Прикажи ги сите ${open.length} отворени` : `Show all ${open.length} open places`}>
              <TileGrid count={open.length} phone="list">
                {open.map(({ listing: l, open: o }, i) => <li key={l.id}><PlaceTile row listing={l} lang={lang} priority={i < 2} badge={<UntilBadge listing={l} open={o} now={now} lang={lang} />} /></li>)}
              </TileGrid>
            </ShowMore>
          </>
        ) : (
          <EmptyState text={mk ? "Во моментов нема отворени места со внесено работно време." : "No places with listed hours are open right now."} href={localPath(lang, "/mesta")} linkLabel={t.seeAllPlaces} />
        )}
      </Container>

      {closed.length > 0 && (
        <Container as="section">
          <details className="border-y border-border">
            <summary className="cursor-pointer py-4"><h2 className={SMALL_TITLE}>{mk ? `Затворени во моментов (${closed.length})` : `Closed right now (${closed.length})`}</h2></summary>
            <ul className="grid gap-x-10 pb-6 max-md:divide-y max-md:divide-border md:grid-cols-2 md:max-xl:[&>li]:border-t md:max-xl:[&>li]:border-border xl:grid-cols-3">{closed.map(({ listing }) => <li key={listing.id}><PlaceRow listing={listing} lang={lang} opens={opensLine(listing, now, lang)} /></li>)}</ul>
          </details>
        </Container>
      )}
    </>
  );
}
