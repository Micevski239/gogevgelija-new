import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isFullLocale, type FullLocale } from "@/lib/i18n";
import { getAllEvents, getAllListings, getAllPromotions, getCategoryBySlug, getListingsByCategory, type ListingCard } from "@/lib/content";
import { list } from "@/lib/category-copy";
import { eventOffers } from "@/lib/event-offers";
import { venuesOf } from "@/lib/new-year";
import { VALENTINE_PATH, isValentineTitle, sellsGifts, valentineProgram, valentineYear, type ValentineProgram } from "@/lib/valentines";
import { pageMetadata } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { SITE_URL } from "@/lib/site";
import { Breadcrumbs, Container, Section } from "@/components/blocks";
import { AppStrip, PageHero, TextColumns } from "@/components/page-ui";
import { EventTile, PlaceTile, PromoTile, TileGrid } from "@/components/tiles";
import JsonLd from "@/components/json-ld";

// The venues add and change their programs in the weeks before; an hour is how long a change may wait.
export const revalidate = 3600;

/** Where the day stands: evenings still to come, all of them over, or nothing published yet. */
type Stage = "ahead" | "over" | "none";

function stageOf(p: ValentineProgram): Stage {
  if (p.day.length === 0) return "none";
  return p.day.some((e) => !e.past) ? "ahead" : "over";
}

function words(lang: FullLocale, year: number, p: ValentineProgram) {
  const mk = lang === "mk";
  const stage = stageOf(p);
  const venues = venuesOf(p.day);
  const where = venues.length ? ` (${list(venues, lang)})` : "";
  const lead = {
    ahead: mk
      ? "Настани за 14 февруари, ресторани, цвеќе и подароци, и ноќевање во градот."
      : "Events on 14 February, restaurants, flowers and gifts, and places to stay in town.",
    over: mk ? `Денот на вљубените ${year} помина. Програмата за следната година ќе биде на оваа страница.` : `Valentine’s Day ${year} is over. Next year’s program will be on this page.`,
    none: mk
      ? "Ресторани, цвеќе и подароци, и ноќевање во градот. Настаните за 14 февруари ќе бидат тука штом ги објават локалите."
      : "Restaurants, flowers and gifts, and places to stay in town. Events for 14 February will be here as soon as the venues publish them.",
  }[stage];
  return {
    stage,
    short: mk ? "Денот на вљубените" : "Valentine’s Day",
    h1: mk ? `Денот на вљубените ${year} во Гевгелија` : `Valentine’s Day ${year} in Gevgelija`,
    lead,
    title: mk ? `14 февруари ${year} во Гевгелија: Денот на вљубените` : `Valentine’s Day ${year} in Gevgelija: where to go`,
    description: stage === "none"
      ? (mk
        ? `Денот на вљубените ${year} во Гевгелија: ресторани, цвеќе и подароци и ноќевање, со работно време и контакт. Настаните за 14 февруари се додаваат штом ги објават локалите.`
        : `Valentine’s Day ${year} in Gevgelija: restaurants, flowers and gifts and places to stay, with opening hours and contacts. Events for 14 February are added as the venues publish them.`)
      : (mk
        ? `Денот на вљубените ${year} во Гевгелија: настани за 14 февруари${where}, ресторани, цвеќе и подароци и ноќевање.`
        : `Valentine’s Day ${year} in Gevgelija: events on 14 February${where}, restaurants, flowers and gifts and places to stay.`),
  };
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isFullLocale(lang)) return {};
  const year = valentineYear();
  const w = words(lang, year, valentineProgram(await getAllEvents(lang), year));
  return pageMetadata({ lang, path: VALENTINE_PATH, title: w.title, description: w.description });
}

/** The places of one category, as its own page lists them. */
async function placesIn(slug: string, lang: FullLocale): Promise<ListingCard[]> {
  const category = await getCategoryBySlug(slug, lang);
  return category ? getListingsByCategory(category.id, lang) : [];
}

const ROW_MAX = 8;

export default async function ValentinePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isFullLocale(lang)) notFound();
  const t = ui(lang);
  const mk = lang === "mk";
  const year = valentineYear();
  const [events, promos, food, stay, all] = await Promise.all([
    getAllEvents(lang), getAllPromotions(lang), placesIn("food", lang), placesIn("sleep-rest", lang), getAllListings(lang),
  ]);
  const program = valentineProgram(events, year);
  const w = words(lang, year, program);
  const deals = promos.filter((p) => !p.expired && isValentineTitle(p.title));
  const gifts = all.filter((l) => sellsGifts(l.tags));
  const listed = [...program.day, ...program.season];
  const texts = w.stage === "ahead" ? await eventOffers(program.day, lang) : [];
  const more = program.season.length + deals.length;

  const places = (title: string, rows: ListingCard[], href?: string) => rows.length > 0 && (
    <Section title={title} href={href} linkLabel={t.seeAll}>
      <TileGrid count={Math.min(rows.length, ROW_MAX)} phone="row">
        {rows.slice(0, ROW_MAX).map((l) => <li key={l.id}><PlaceTile small listing={l} lang={lang} line="address" /></li>)}
      </TileGrid>
    </Section>
  );
  const evenings = program.day.length > 0 && (
    <Section title={w.stage === "ahead" ? (mk ? "Настани за Денот на вљубените" : "Valentine’s Day events") : (mk ? `Настаните за 14 февруари ${year}` : `The events of 14 February ${year}`)} href={`/${lang}/nastani`} linkLabel={t.seeAll}>
      <TileGrid count={program.day.length}>{program.day.map((e) => <li key={e.id}><EventTile event={e} lang={lang} poster /></li>)}</TileGrid>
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
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.events, path: "/nastani" }, { name: w.short, path: VALENTINE_PATH }]} />
        <PageHero src="/city/spomenik.webp" position="50% 39%" title={w.h1} lead={w.lead} />
      </Container>

      {w.stage === "ahead" && evenings}
      {texts.length > 0 && (
        <Section title={mk ? "Што нуди секое место" : "What each venue offers"}>
          <TextColumns columns={texts.length === 2 ? 2 : texts.length === 4 ? 4 : 3} items={texts} />
        </Section>
      )}

      {more > 0 && (
        <Section title={mk ? "Програми и понуди" : "Programs and deals"}>
          <TileGrid count={more}>
            {program.season.map((e) => <li key={`e${e.id}`}><EventTile event={e} lang={lang} /></li>)}
            {deals.map((p) => <li key={`p${p.id}`}><PromoTile promo={p} lang={lang} /></li>)}
          </TileGrid>
        </Section>
      )}

      {places(mk ? "Каде да јадете" : "Where to eat", food, `/${lang}/kategorija/food`)}
      {places(mk ? "Цвеќе и подароци" : "Flowers and gifts", gifts)}
      {places(mk ? "Каде да преспиете" : "Where to stay", stay, `/${lang}/kategorija/sleep-rest`)}

      {w.stage === "over" && evenings}

      <AppStrip
        title={mk ? "Приклучи се на настан во апликацијата" : "Join an event in the app"}
        body={mk ? "Означи дека доаѓаш и добиј потсетник пред да почне." : "Say you’re going and get a reminder before it starts."}
      />
    </main>
  );
}
