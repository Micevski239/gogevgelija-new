import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isFullLocale, type FullLocale } from "@/lib/i18n";
import { getAllEvents, getAllPromotions, getEventBySlug, type EventCard } from "@/lib/content";
import { list } from "@/lib/category-copy";
import { NEW_YEAR_PATH, isNewYearDeal, newYearOf, newYearProgram, venuesOf, type NewYearProgram } from "@/lib/new-year";
import { clip, pageMetadata } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { SITE_URL } from "@/lib/site";
import { Breadcrumbs, Container, Section } from "@/components/blocks";
import { AppStrip, EmptyState, PageHero, TextColumns } from "@/components/page-ui";
import { EventTile, PromoTile, TileGrid } from "@/components/tiles";
import JsonLd from "@/components/json-ld";

// The venues add and change their programs during December; an hour is how long a change may wait.
export const revalidate = 3600;

/** Where the season stands: evenings still to come, only 1 and 2 January left, all of it over, or nothing published yet. */
type Stage = "ahead" | "after" | "over" | "none";

function stageOf(p: NewYearProgram): Stage {
  if (p.eve.length === 0) return "none";
  if (p.eve.some((e) => !e.past)) return "ahead";
  return p.after.some((e) => !e.past) ? "after" : "over";
}

function words(lang: FullLocale, year: number, p: NewYearProgram) {
  const mk = lang === "mk";
  const stage = stageOf(p);
  const venues = venuesOf(p.eve);
  const n = venues.length;
  const lead = {
    ahead: mk
      ? `${n === 1 ? "Едно место" : `${n} места`} со објавена програма за 31 декември. Почеток, цена на влез и резервации на едно место.`
      : `${n === 1 ? "One venue has" : `${n} venues have`} published a program for 31 December. Start time, entry price and bookings in one place.`,
    after: mk ? "Дочекот помина. Еве што има на 1 и 2 јануари." : "New Year's Eve is over. Here is what's on 1 and 2 January.",
    over: mk ? `Дочекот на ${year} помина. Програмата за следната година ќе биде на оваа страница.` : `New Year ${year} has been seen in. Next year's program will be on this page.`,
    none: mk ? "Програмата ќе биде на оваа страница штом ја објават локалите." : "The program will be on this page as soon as the venues publish it.",
  }[stage];
  return {
    stage,
    short: mk ? "Дочек на Нова година" : "New Year",
    h1: mk ? `Дочек на Нова година ${year} во Гевгелија` : `New Year ${year} in Gevgelija`,
    lead,
    title: mk
      ? `Дочек на Нова година ${year} во Гевгелија${stage === "none" ? "" : ": каде и цени"}`
      : `New Year ${year} in Gevgelija${stage === "none" ? "" : ": where to go and prices"}`,
    description: stage === "none"
      ? (mk
        ? `Програма за дочек на Нова година ${year} во Гевгелија: локали, музика, цена на влез и резервации. Се дополнува штом локалите ја објават.`
        : `New Year ${year} in Gevgelija: venues, music, entry price and bookings. Filled in as soon as the venues publish their programs.`)
      : (mk
        ? `Каде за дочек на Нова година ${year} во Гевгелија: ${list(venues, lang)}. Почеток, цена на влез и резервации, и што има на 1 и 2 јануари.`
        : `Where to see in New Year ${year} in Gevgelija: ${list(venues, lang)}. Start time, entry price and bookings, and what's on 1 and 2 January.`),
  };
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isFullLocale(lang)) return {};
  const year = newYearOf();
  const w = words(lang, year, newYearProgram(await getAllEvents(lang), year));
  return pageMetadata({ lang, path: NEW_YEAR_PATH, title: w.title, description: w.description });
}

/** What a venue wrote about its evening, as one short text: who plays, what the price covers, where to book.
 *  The venue is named as on the event itself, the same name the description above the list uses. */
async function offers(eve: EventCard[], lang: FullLocale): Promise<{ title: string; text: string }[]> {
  const details = await Promise.all(eve.map((e) => getEventBySlug(e.slug, lang)));
  const items = details.flatMap((d) => {
    const text = d?.description.split(/\n+/).map((s) => s.trim()).filter(Boolean).join(" ");
    return d && text ? [{ venue: d.location.trim() || d.venues[0]?.title || "", event: d.title, text: clip(text, 420) }] : [];
  });
  // Two evenings at one venue are told apart by the name of the evening.
  const twice = (venue: string) => items.filter((i) => i.venue === venue).length > 1;
  return items.map((i) => ({ title: !i.venue || twice(i.venue) ? i.event : i.venue, text: i.text }));
}

export default async function NewYearPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isFullLocale(lang)) notFound();
  const t = ui(lang);
  const mk = lang === "mk";
  const year = newYearOf();
  const [events, promos] = await Promise.all([getAllEvents(lang), getAllPromotions(lang)]);
  const program = newYearProgram(events, year);
  const w = words(lang, year, program);
  const deals = promos.filter((p) => !p.expired && isNewYearDeal(p.title));
  const listed = [...program.eve, ...program.after, ...program.season];
  const texts = w.stage === "ahead" ? await offers(program.eve, lang) : [];
  const more = program.season.length + deals.length;

  const eve = program.eve.length > 0 && (
    <Section title={w.stage === "ahead" ? (mk ? "Каде за дочек, 31 декември" : "Where to go on 31 December") : (mk ? "Дочекот на 31 декември" : "New Year's Eve, 31 December")}>
      <TileGrid count={program.eve.length}>{program.eve.map((e) => <li key={e.id}><EventTile event={e} lang={lang} poster dated={false} /></li>)}</TileGrid>
    </Section>
  );
  const after = program.after.length > 0 && (
    <Section title={mk ? "1 и 2 јануари" : "1 and 2 January"} href={`/${lang}/nastani`} linkLabel={t.seeAll}>
      <TileGrid count={program.after.length}>{program.after.map((e) => <li key={e.id}><EventTile event={e} lang={lang} poster /></li>)}</TileGrid>
    </Section>
  );

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd
        data={listed.length > 0 ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: w.h1,
          itemListElement: listed.map((e, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/${lang}/nastani/${e.slug}`, name: e.title })),
        } : null}
      />

      <Container className="flex flex-col gap-5 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.events, path: "/nastani" }, { name: w.short, path: NEW_YEAR_PATH }]} />
        <PageHero src="/city/spomenik.webp" position="50% 39%" title={w.h1} lead={w.lead} />
      </Container>

      {w.stage === "none" && (
        <Container>
          <EmptyState
            text={mk ? `Уште нема објавена програма за дочек на Нова година ${year}.` : `No program for New Year ${year} has been published yet.`}
            href={`/${lang}/nastani`}
            linkLabel={mk ? "Види ги настаните" : "See the events"}
          />
        </Container>
      )}

      {w.stage === "ahead" && eve}
      {texts.length > 0 && (
        <Section title={mk ? "Што нуди секое место" : "What each venue offers"}>
          <TextColumns columns={texts.length === 2 ? 2 : texts.length === 4 ? 4 : 3} items={texts} />
        </Section>
      )}
      {after}
      {w.stage !== "ahead" && eve}

      {more > 0 && (
        <Section title={mk ? "Празнични програми и понуди" : "Holiday programs and deals"}>
          <TileGrid count={more}>
            {program.season.map((e) => <li key={`e${e.id}`}><EventTile event={e} lang={lang} /></li>)}
            {deals.map((p) => <li key={`p${p.id}`}><PromoTile promo={p} lang={lang} /></li>)}
          </TileGrid>
        </Section>
      )}

      <AppStrip
        title={mk ? "Приклучи се на настан во апликацијата" : "Join an event in the app"}
        body={mk ? "Означи дека доаѓаш и добиј потсетник пред да почне." : "Say you’re going and get a reminder before it starts."}
      />
    </main>
  );
}
