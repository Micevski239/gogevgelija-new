import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
import type { EventCard, ListingDetail } from "@/lib/content";
import { eventTime, pastAfter } from "@/lib/dates";
import { ui } from "@/lib/ui";
import Fold from "./fold";
import HoursTable, { TodayHours } from "./hours-table";
import { CalendarIcon, CheckIcon, FacebookIcon, GlobeIcon, InstagramIcon, NavIcon, PhoneIcon, PinIcon } from "./icons";
import { tel } from "./linked-text";
import { OpenBadge, WhileToday } from "./live-status";
import { BTN_LINE } from "./page-ui";
import { SECTION_TITLE } from "./type";

/** Copy used only on the place page. */
export function placeCopy(lang: Locale) {
  // A Greek sentence about a place would need the gender of its name, so the Greek texts do not put the name in one.
  if (lang === "el") {
    return {
      contact: "Επικοινωνία",
      menu: "Μενού και τιμές",
      currency: "MKD",
      fullMenu: "Ολόκληρο το μενού",
      amenities: "Παροχές",
      about: (name: string) => `${name}: περιγραφή`,
      city: "1480 Gevgelija",
      tonight: (time: string | null) => `Σήμερα${time ? `, ${time}` : ""}`,
      appBody: () => "Αποθηκεύστε αυτό το μέρος στην εφαρμογή και μάθετε πρώτοι για τις νέες προσφορές και εκδηλώσεις του.",
    };
  }
  const mk = lang === "mk";
  return {
    contact: mk ? "Контакт" : "Contact",
    menu: mk ? "Мени и цени" : "Menu and prices",
    currency: mk ? "ден." : "MKD",
    fullMenu: mk ? "Целото мени" : "Full menu",
    amenities: mk ? "Погодности" : "Amenities",
    about: (name: string) => (mk ? `За ${name}` : `About ${name}`),
    city: mk ? "1480 Гевгелија" : "1480 Gevgelija",
    tonight: (time: string | null) => (mk ? `Денес${time ? ` во ${time}` : ""}` : `Today${time ? ` at ${time}` : ""}`),
    appBody: (name: string) => (mk ? `Зачувај го ${name} и добивај ги неговите нови промоции и настани.` : `Save ${name} and get its new deals and events.`),
  };
}

/** Some have no door to walk to: their address is "Онлајн Продавница". */
const isOnline = (address: string) => /онлајн|online/i.test(address);

/** The address with the town added when it is missing. */
export function fullAddress(address: string, lang: Locale): string {
  return isOnline(address) || /гевгелија|gevgelija/i.test(address) ? address : `${address}, ${placeCopy(lang).city}`;
}

/**
 * Everything needed to get there or get in touch, once and in one place: open or closed, call and directions, the
 * address and phone, the week's hours, then the website and social links. Sticky beside the text on desktop; on phones
 * it sits right under the photo, with today's hours beside the badge and the week folded. Below a computer it also says what
 * is on tonight, because the list of events stands far under the menu there. `wide`: on an upright tablet the card is as wide
 * as the page, so the hours stand on its right.
 */
export function PlaceInfoCard({ listing, events, lang, wide }: { listing: ListingDetail; events: EventCard[]; lang: Locale; wide: boolean }) {
  const t = ui(lang);
  const c = placeCopy(lang);
  const links = [
    listing.websiteUrl && { href: listing.websiteUrl, label: t.website, icon: GlobeIcon, track: "website" },
    listing.instagramUrl && { href: listing.instagramUrl, label: "Instagram", icon: InstagramIcon, track: "instagram" },
    listing.facebookUrl && { href: listing.facebookUrl, label: "Facebook", icon: FacebookIcon, track: "facebook" },
  ].filter(Boolean) as { href: string; label: string; icon: typeof GlobeIcon; track: string }[];
  const both = Boolean(listing.phoneNumber && listing.googleMapsUrl);
  const big = `flex min-h-[52px] items-center justify-center gap-2 rounded-full px-4 font-bold transition ${both ? "" : "col-span-2"}`;
  // Three blocks in two columns: the badge gets its own row, or the address stands beside the buttons and the links.
  const three = wide && !listing.hours && [listing.open, listing.phoneNumber || listing.googleMapsUrl, listing.address || listing.phoneNumber, links.length > 0].filter(Boolean).length === 3;
  const tonight = events.filter((e) => e.date && !e.date.end);

  const columns = !wide ? "" : `md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:gap-x-8 ${listing.hours ? "md:max-lg:grid-rows-[auto_auto_auto_1fr] md:max-lg:items-start" : "md:max-lg:items-center"}`;

  return (
    <div className={`flex flex-col gap-5 rounded-card border border-border bg-background p-5 shadow-card md:p-6 lg:max-xl:gap-4 lg:max-xl:p-5 ${columns}`}>
      {(listing.open || listing.hours) && (
        <div className={`flex max-md:min-h-7 max-md:flex-wrap max-md:items-center max-md:justify-between max-md:gap-x-3 max-md:gap-y-2 ${listing.open ? "" : "md:hidden"} ${three ? "md:max-lg:col-span-full" : ""}`}>
          {listing.open && <OpenBadge open={listing.open} lang={lang} className="px-3 py-1.5 max-xl:text-sm" />}
          {listing.hours && <span className="md:hidden"><TodayHours hours={listing.hours} open={listing.open} lang={lang} /></span>}
        </div>
      )}

      {(listing.phoneNumber || listing.googleMapsUrl) && (
        <div className="grid grid-cols-2 gap-2.5">
          {listing.phoneNumber && <a href={tel(listing.phoneNumber)} data-track="call" className={`${big} bg-accent text-white hover:bg-accent-strong`}><PhoneIcon size={18} />{t.call}</a>}
          {listing.googleMapsUrl && <a href={listing.googleMapsUrl} data-track="directions" rel="noopener" className={`${big} bg-foreground text-white hover:bg-black`}><NavIcon size={18} />{t.directions}</a>}
        </div>
      )}

      {(listing.address || listing.phoneNumber || tonight.length > 0) && (
        <div className={`flex flex-col gap-5 empty:hidden ${three && !listing.open ? "md:max-lg:row-span-2" : ""}`}>
          {(listing.address || listing.phoneNumber) && (
            <dl className="flex flex-col gap-3">
              {listing.address && (
                <div className="flex items-start gap-3">
                  <dt className="mt-0.5 shrink-0 text-accent">{isOnline(listing.address) ? <GlobeIcon size={20} /> : <PinIcon size={20} />}<span className="sr-only">{t.address}</span></dt>
                  <dd className="min-w-0 font-medium">{fullAddress(listing.address, lang)}</dd>
                </div>
              )}
              {listing.phoneNumber && (
                <div className="flex items-center gap-3">
                  <dt className="shrink-0 text-accent"><PhoneIcon size={20} /><span className="sr-only">{t.phone}</span></dt>
                  <dd><a href={tel(listing.phoneNumber)} data-track="call" className="font-medium tabular-nums transition hover:text-accent max-xl:-my-2.5 max-xl:inline-block max-xl:py-2.5">{listing.phoneNumber}</a></dd>
                </div>
              )}
            </dl>
          )}
          {tonight.map((e) => (
            <WhileToday key={e.id} date={e.date!.date} until={pastAfter(e.date)}>
              <Link href={localPath(lang, `/nastani/${e.slug}`)} className="-my-2.5 flex items-start gap-3 py-2.5 font-medium transition hover:text-accent xl:hidden">
                <CalendarIcon size={20} className="mt-0.5 shrink-0 text-accent" />
                <span className="min-w-0">{c.tonight(eventTime(e.date!))}: {e.title}</span>
              </Link>
            </WhileToday>
          ))}
        </div>
      )}

      {listing.hours && (
        <section className={`border-t border-border pt-5 max-md:pt-2 ${links.length === 0 ? "max-md:-mb-3" : "max-md:-mb-2"} ${wide ? "md:max-lg:col-start-2 md:max-lg:row-span-4 md:max-lg:row-start-1 md:max-lg:border-l md:max-lg:border-t-0 md:max-lg:pl-8 md:max-lg:pt-0" : ""}`}>
          <Fold title={<h2 className="text-lg">{t.hours}</h2>} className="flex flex-col gap-2">
            <HoursTable hours={listing.hours} lang={lang} />
          </Fold>
        </section>
      )}

      {links.length > 0 && (
        <ul className={`flex flex-wrap gap-2 border-t border-border pt-5 max-xl:grid max-xl:grid-cols-2 max-xl:gap-2.5 ${links.length % 2 === 1 ? "max-xl:[&>li:first-child]:col-span-2" : ""} ${wide && !listing.hours ? "md:max-lg:border-t-0 md:max-lg:pt-0" : ""}`}>
          {links.map((l) => (
            <li key={l.track}>
              <a href={l.href} data-track={l.track} rel="sponsored noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-foreground/15 px-4 text-sm font-bold transition hover:border-foreground hover:bg-foreground hover:text-white max-xl:w-full max-xl:justify-center max-xl:px-2">
                <l.icon size={17} />{l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A titled block inside the main column; left-aligned because it sits beside the info card. */
export function ColSection({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 md:gap-6">
      <h2 className={SECTION_TITLE}>{title}</h2>
      {children}
    </section>
  );
}

/** The price list. A long one (some have 17 parts) is a list of its headings on a phone; the first one is open when it is short. */
export function MenuList({ listing, lang }: { listing: ListingDetail; lang: Locale }) {
  const c = placeCopy(lang);
  const lines = listing.menu.reduce((n, section) => n + section.items.length, 0);
  const folds = lines > 16 && listing.menu.length > 2 && listing.menu.every((section) => section.heading);
  return (
    <ColSection title={listing.menuLabel || c.menu}>
      <div className={`flex flex-col md:gap-6 ${folds ? "max-md:border-t max-md:border-border" : "gap-4"}`}>
        {listing.menu.map((section, si) => {
          const heading = section.heading && <h3 className="text-lg font-bold">{section.heading}</h3>;
          const list = (
            <ul className={`grid gap-x-10 md:grid-cols-2 ${folds ? "max-md:pb-3 max-md:[&>li:last-child]:border-b-0" : ""}`}>
              {section.items.map((item, ii) => (
                <li key={ii} className="flex items-start justify-between gap-4 border-b border-border py-3">
                  <span className="min-w-0 max-xl:[overflow-wrap:anywhere]">
                    <span className="font-medium">{item.name}</span>
                    {item.description && <span className="block text-sm text-muted">{item.description}</span>}
                  </span>
                  {item.price && <span className="shrink-0 font-bold tabular-nums">{item.price} {c.currency}</span>}
                </li>
              ))}
            </ul>
          );
          return folds
            ? <Fold key={si} title={heading} startOpen={si === 0 && section.items.length <= 8} className="flex flex-col gap-1 max-md:border-b max-md:border-border">{list}</Fold>
            : <div key={si} className="flex flex-col gap-1">{heading}{list}</div>;
        })}
      </div>
      {listing.menuUrl && <a href={listing.menuUrl} rel="noopener" className={`${BTN_LINE} w-fit`}>{c.fullMenu}</a>}
    </ColSection>
  );
}

/** What the place offers, as a plain two-column list; `narrow`: beside a picture an upright tablet has room for one column. */
export function CheckList({ items, narrow = false }: { items: string[]; narrow?: boolean }) {
  return (
    <ul className={`grid gap-x-8 gap-y-3 sm:grid-cols-2 ${narrow ? "md:max-lg:grid-cols-1" : ""}`}>
      {items.map((a) => <li key={a} className="flex items-start gap-3"><CheckIcon size={20} className="mt-0.5 shrink-0 text-accent" />{a}</li>)}
    </ul>
  );
}
