import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isFullLocale } from "@/lib/i18n";
import { getAllEvents } from "@/lib/content";
import { NEW_YEAR_PATH, newYearOf, newYearProgram } from "@/lib/new-year";
import { VALENTINE_PATH, inValentineSeason, valentineYear } from "@/lib/valentines";
import { pageMetadata } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { INSTAGRAM_URL, SITE_URL } from "@/lib/site";
import { Breadcrumbs, Container, SectionHeading } from "@/components/blocks";
import EventProgram from "@/components/event-program";
import { AppStrip, EmptyState, JumpLinks, PageHero } from "@/components/page-ui";
import ShowMore from "@/components/show-more";
import { EventRow } from "@/components/tiles";
import JsonLd from "@/components/json-ld";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isFullLocale(lang)) return {};
  const events = await getAllEvents(lang);
  const upcoming = events.filter((e) => !e.past);
  const mk = lang === "mk";
  const names = upcoming.slice(0, 3).map((e) => e.title).join(", ");
  return pageMetadata({
    lang,
    path: "/nastani",
    title: mk ? "Настани во Гевгелија: концерти, забави и викенд програма" : "Events in Gevgelija: concerts, parties and what's on this weekend",
    description: mk
      ? `Што има во Гевгелија: ${upcoming.length} претстојни настани${names ? `, меѓу нив ${names}` : ""}. Датум, место и цена на влез.`
      : `What's on in Gevgelija: ${upcoming.length} upcoming events${names ? `, including ${names}` : ""}. Date, venue and entry price.`,
  });
}

export default async function EventsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isFullLocale(lang)) notFound();
  const t = ui(lang);
  const mk = lang === "mk";
  const events = await getAllEvents(lang);
  const upcoming = events.filter((e) => !e.past);
  const past = events.filter((e) => e.past).slice(0, 12);
  const year = newYearOf();
  const newYearAhead = newYearProgram(upcoming, year).eve.length > 0;
  // The pages that gather one holiday, while that holiday is ahead.
  const holidays = [
    ...(newYearAhead ? [{ href: `/${lang}${NEW_YEAR_PATH}`, label: mk ? `Дочек на Нова година ${year}` : `New Year ${year}` }] : []),
    ...(inValentineSeason() ? [{ href: `/${lang}${VALENTINE_PATH}`, label: mk ? `Денот на вљубените ${valentineYear()}` : `Valentine’s Day ${valentineYear()}` }] : []),
  ];

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: mk ? "Настани во Гевгелија" : "Events in Gevgelija",
          itemListElement: upcoming.map((e, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/${lang}/nastani/${e.slug}`, name: e.title })),
        }}
      />

      <Container className="flex flex-col gap-5 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.events, path: "/nastani" }]} />
        <PageHero
          src="/city/spomenik.webp"
          position="50% 39%"
          title={mk ? "Настани во Гевгелија" : "Events in Gevgelija"}
          lead={mk ? "Концерти, забави и програма за деца, ден по ден." : "Concerts, parties and shows for children, day by day."}
          leadClass={upcoming.length === 0 ? "max-xl:hidden" : ""}
        >
          {holidays.length > 0 && <JumpLinks label={mk ? "Празници" : "Holidays"} links={holidays} />}
        </PageHero>
      </Container>

      <Container>
        {upcoming.length > 0 ? (
          <EventProgram events={upcoming} builtAt={new Date()} lang={lang} />
        ) : (
          <EmptyState
            text={mk ? "Во моментов нема најавени настани. Новите ги објавуваме и на Instagram." : "No events announced right now. We also post new ones on Instagram."}
            href={INSTAGRAM_URL}
            linkLabel={mk ? "Следи нè на Instagram" : "Follow us on Instagram"}
            external
          />
        )}
      </Container>

      {past.length > 0 && (
        <Container as="section" className="flex flex-col gap-5 md:gap-8 md:max-xl:gap-10">
          <SectionHeading title={t.pastEvents} />
          <ShowMore first={4} count={past.length} label={mk ? `Прикажи ги сите ${past.length}` : `Show all ${past.length}`}>
            {/* A last one alone in its row on a tablet is left out: it is the oldest. */}
            <ul className="grid gap-x-10 border-y border-border py-2 max-xl:py-0 max-xl:[&>li]:border-border max-sm:[&>li+li]:border-t sm:max-lg:[&>li:nth-child(n+3)]:border-t lg:max-xl:[&>li:nth-child(n+4)]:border-t sm:grid-cols-2 lg:grid-cols-3 min-[1800px]:grid-cols-4 sm:max-lg:[&>li:nth-child(2n+3):last-child]:hidden lg:max-xl:[&>li:nth-child(3n+4):last-child]:hidden">
              {past.map((e) => <li key={e.id}><EventRow event={e} lang={lang} dated /></li>)}
            </ul>
          </ShowMore>
        </Container>
      )}

      <div className={upcoming.length === 0 ? "max-xl:hidden" : "contents"}><AppStrip
        title={mk ? "Приклучи се на настан во апликацијата" : "Join an event in the app"}
        body={mk ? "Означи дека доаѓаш и добиј потсетник пред да почне." : "Say you’re going and get a reminder before it starts."}
      /></div>
    </main>
  );
}
