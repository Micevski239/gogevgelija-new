import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { isFullLocale } from "@/lib/i18n";
import { getAllEvents, getEventBySlug } from "@/lib/content";
import { imageUrl, pageMetadata, withoutGluedDigit } from "@/lib/seo";
import { eventJsonLd } from "@/lib/schema";
import { eventWhen, pastAfter, type ParsedEventDate } from "@/lib/dates";
import { NEW_YEAR_PATH, inNewYearProgram } from "@/lib/new-year";
import { VALENTINE_PATH, inValentineProgram } from "@/lib/valentines";
import { ui } from "@/lib/ui";
import { supabase } from "@/lib/supabase";
import { SITE_URL } from "@/lib/site";
import { Breadcrumbs, Container, Section } from "@/components/blocks";
import { AppStrip, BTN_ACCENT, BTN_WAY, DETAIL_ACTIONS, DetailImage, DetailLayout, Fact, FactPlaces, Facts, OverNotice, TextLines } from "@/components/page-ui";
import { CheckList, fullAddress } from "@/components/place-detail-ui";
import { EventTile, TileGrid } from "@/components/tiles";
import { CalendarIcon, NavIcon, PhoneIcon } from "@/components/icons";
import JsonLd from "@/components/json-ld";
import { tel } from "@/components/linked-text";
import { WhileUpcoming } from "@/components/live-status";
import { TrackContent } from "@/components/track";
import { SECTION_TITLE } from "@/components/type";

export const revalidate = 86400;

export async function generateStaticParams() {
  const { data } = await supabase.from("events").select("slug").eq("is_active", true);
  return (data ?? []).filter((e) => e.slug).map((e) => ({ slug: e.slug as string }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isFullLocale(lang)) return {};
  const e = await getEventBySlug(slug, lang);
  if (!e) return {};
  const mk = lang === "mk";
  const where = e.venues[0]?.title || e.location;
  const title = `${e.title}${e.dateTime ? `, ${e.dateTime}` : ""}${mk ? " во Гевгелија" : " in Gevgelija"}`;
  const description = e.description || (mk ? `${e.title} во ${where}, ${e.dateTime}. ${e.entryPrice}.` : `${e.title} at ${where}, ${e.dateTime}. ${e.entryPrice}.`);
  return pageMetadata({ lang, path: `/nastani/${e.slug}`, title, description, image: imageUrl(e.image), type: "article" });
}

/** Google Calendar link: two hours from a known start, whole days otherwise (Google's last day is not included, so one more). */
function calendarUrl(title: string, date: ParsedEventDate, details: string, location: string): string {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const dayAfter = (iso: string) => stamp(new Date(new Date(`${iso.slice(0, 10)}T00:00:00Z`).getTime() + 86400000)).slice(0, 8);
  const dates = date.hasTime && !date.endIso
    ? `${stamp(date.date)}/${stamp(new Date(date.date.getTime() + 2 * 3600 * 1000))}`
    : `${date.iso.slice(0, 10).replace(/-/g, "")}/${dayAfter(date.endIso ?? date.iso)}`;
  const p = new URLSearchParams({ action: "TEMPLATE", text: title, dates, details, location });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

/** On a phone as large as the other headings of the page. */

export default async function EventPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isFullLocale(lang)) notFound();
  const [event, all] = await Promise.all([getEventBySlug(slug, lang), getAllEvents(lang)]);
  if (!event) {
    const real = withoutGluedDigit(slug);
    if (real && (await getEventBySlug(real, lang))) permanentRedirect(`/${lang}/nastani/${real}`);
    notFound();
  }
  const t = ui(lang);
  const mk = lang === "mk";
  const { date } = event;
  const venue = event.venues[0];
  const location = venue ? `${venue.title}, ${venue.address}, Gevgelija` : `${event.location}, Gevgelija`;
  const paragraphs = event.description.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  // The day and its month stay on one line.
  const when = date ? eventWhen(date, lang).replace(/(\d) (?=\p{L})/gu, "$1\u00a0") : event.dateTime;
  const poster = imageUrl(event.image ?? event.thumbnailImage);
  // The page is cached for a day, so the browser checks the date again.
  const life = { until: pastAfter(date), past: event.past };
  const related = all.filter((e) => !e.past && e.id !== event.id).slice(0, 6);
  // An evening of the New Year program is one step under the page that lists them all.
  const newYear = inNewYearProgram(event) ? [{ name: mk ? "Дочек на Нова година" : "New Year", path: NEW_YEAR_PATH }]
    : inValentineProgram(event) ? [{ name: mk ? "Денот на вљубените" : "Valentine’s Day", path: VALENTINE_PATH }] : [];
  const directionsHref = event.googleMapsUrl ?? (venue ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}` : null);

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd data={eventJsonLd(event, lang)} />
      <TrackContent kind="event" id={event.id} />

      <Container className="flex flex-col gap-5 pt-3 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.events, path: "/nastani" }, ...newYear, { name: event.title, path: `/nastani/${event.slug}` }]} />
        <DetailLayout
          title={event.title}
          notice={<WhileUpcoming {...life} after={<OverNotice>{mk ? "Овој настан помина." : "This event is over."}</OverNotice>}>{null}</WhileUpcoming>}
          image={poster && <DetailImage src={poster} alt={event.title} lang={lang} />}
        >
          <Facts beside={Boolean(poster)}>
            {when && <Fact label={mk ? "Кога" : "When"}><span className="first-letter:uppercase inline-block">{when}</span></Fact>}
            <Fact label={t.whereAt}>
              {event.venues.length > 0
                ? <FactPlaces lang={lang} places={event.venues.map((v) => ({ href: `/${lang}/mesta/${v.slug}`, title: v.title, address: v.address && fullAddress(v.address, lang) }))} />
                : event.location}
            </Fact>
            {/* Evenings are booked by phone: a tablet has the number here, a phone the red button, a computer has it in the text. */}
            {event.phoneNumber && (
              <WhileUpcoming {...life}>
                <Fact label={t.phone} className="max-md:hidden! xl:hidden"><a href={tel(event.phoneNumber)} data-track="call" className="-my-2.5 inline-block py-2.5 tabular-nums text-accent">{event.phoneNumber}</a></Fact>
              </WhileUpcoming>
            )}
            {event.entryPrice && <Fact label={t.entry}>{event.entryPrice}</Fact>}
            {event.ageLimit && <Fact label={t.ageLimit}>{event.ageLimit}</Fact>}
            {event.joinCount > 0 && <Fact label={mk ? "Доаѓаат" : "Going"}>{t.joined(event.joinCount)}</Fact>}
          </Facts>

          {(date || directionsHref || event.phoneNumber) && (
            <div className={DETAIL_ACTIONS}>
              {event.phoneNumber && (
                <WhileUpcoming {...life}>
                  <a href={tel(event.phoneNumber)} data-track="call" className={`${BTN_ACCENT} border border-accent md:hidden`}><PhoneIcon size={18} />{t.call}</a>
                </WhileUpcoming>
              )}
              {date && (
                <WhileUpcoming {...life}>
                  <a href={calendarUrl(event.title, date, `${SITE_URL}/${lang}/nastani/${event.slug}`, location)} rel="noopener" className={`${BTN_ACCENT} ${event.phoneNumber ? "max-md:order-last max-md:basis-full! max-md:border max-md:border-foreground/15 max-md:bg-transparent max-md:text-foreground" : ""}`}><CalendarIcon size={18} />{t.addToCalendar}</a>
                </WhileUpcoming>
              )}
              {directionsHref && <a href={directionsHref} data-track="directions" rel="noopener" className={BTN_WAY}><NavIcon size={18} />{t.directions}</a>}
            </div>
          )}

          {paragraphs.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className={SECTION_TITLE}>{mk ? "За настанот" : "About the event"}</h2>
              <TextLines lines={paragraphs} />
            </section>
          )}

          {event.expectations.length > 0 && (
            <section className="flex flex-col gap-4">
              <h2 className={SECTION_TITLE}>{mk ? "Што да очекувате" : "What to expect"}</h2>
              <CheckList narrow={Boolean(poster)} items={event.expectations.map((x) => x.text)} />
            </section>
          )}
        </DetailLayout>
      </Container>

      {related.length > 0 && (
        <Section title={mk ? "Други настани" : "More events"} href={`/${lang}/nastani`} linkLabel={t.seeAll} className="[&:not(:has(li))]:hidden">
          <TileGrid count={related.length} oneRow>{related.map((e) => <WhileUpcoming key={e.id} until={pastAfter(e.date)}><li><EventTile event={e} lang={lang} poster /></li></WhileUpcoming>)}</TileGrid>
        </Section>
      )}

      <WhileUpcoming {...life}>
        <AppStrip
          title={mk ? "Приклучи се во апликацијата" : "Join in the app"}
          body={mk ? "Означи дека доаѓаш и добиј потсетник пред настанот." : "Say you’re going and get a reminder before it starts."}
        />
      </WhileUpcoming>
    </main>
  );
}
