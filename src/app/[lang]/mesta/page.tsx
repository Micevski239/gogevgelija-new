import Reveal from "@/components/reveal";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n";
import { getAllListings, getListingCategories } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { itemListJsonLd } from "@/lib/schema";
import { ui } from "@/lib/ui";
import { Breadcrumbs, CategoryTiles, Container, SearchForm, SectionHeading } from "@/components/blocks";
import { PageHero, PartnerStrip } from "@/components/page-ui";
import { PlaceTile, TileGrid } from "@/components/tiles";
import JsonLd from "@/components/json-ld";
import ShowMore from "@/components/show-more";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const [listings, categories] = await Promise.all([getAllListings(lang), getListingCategories(lang)]);
  const n = listings.length;
  const some = categories.slice(0, 5).map((c) => c.name.toLowerCase()).join(", ");
  return pageMetadata({
    lang,
    path: "/mesta",
    title: {
      mk: `Места во Гевгелија: ${n} ресторани, кафулиња, хотели и услуги`,
      en: `Places in Gevgelija: ${n} restaurants, cafés, hotels and services`,
      el: `Μέρη στη Γευγελή: ${n} εστιατόρια, καφέ, ξενοδοχεία και υπηρεσίες`,
    }[lang],
    description: {
      mk: `Сите ${n} места на GoGevgelija во ${categories.length} категории, со работно време, мени и насоки: ${some} и повеќе.`,
      en: `All ${n} places on GoGevgelija across ${categories.length} categories, with opening hours, menus and directions: ${some} and more.`,
      el: `Τα ${n} μέρη του GoGevgelija σε ${categories.length} κατηγορίες, με ωράρια, μενού και οδηγίες διαδρομής: ${some} και άλλες κατηγορίες.`,
    }[lang],
  });
}

export default async function PlacesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = ui(lang);
  const [listings, categories] = await Promise.all([getAllListings(lang), getListingCategories(lang)]);
  const n = listings.length;
  const title = { mk: "Места во Гевгелија", en: "Places in Gevgelija", el: "Μέρη στη Γευγελή" }[lang];

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd data={itemListJsonLd(lang, title, listings)} />

      <Container className="flex flex-col gap-5 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.places, path: "/mesta" }]} />
        <PageHero
          src="/city/postojka.webp"
          title={title}
          lead={{
            mk: `${n} места, со работно време, телефон и насоки.`,
            en: `${n} places, with opening hours, phone numbers and directions.`,
            el: `${n} μέρη, με ωράρια, τηλέφωνα και οδηγίες διαδρομής.`,
          }[lang]}
        >
          <div className="mt-2 flex w-full justify-center">
            <SearchForm lang={lang} idSuffix="-places" />
          </div>
        </PageHero>
      </Container>

      <Container as="section" className="flex flex-col gap-5 md:gap-10">
        <SectionHeading title={{ mk: "Категории", en: "Categories", el: "Κατηγορίες" }[lang]} />
        <CategoryTiles lang={lang} categories={categories} />
      </Container>

      {/* One grid of every place (featured first, as the data comes), so small categories don't leave half-empty rows. */}
      <Reveal>
        <Container as="section" className="flex flex-col gap-5 md:gap-10">
          <SectionHeading title={t.seeAllPlaces} />
          <ShowMore first={12} count={listings.length} label={{ mk: `Прикажи ги сите ${n} места`, en: `Show all ${n} places`, el: `Δείτε και τα ${n} μέρη` }[lang]}>
            <TileGrid count={listings.length}>
              {listings.map((l, i) => <li key={l.id}><PlaceTile listing={l} lang={lang} priority={i < 6} /></li>)}
            </TileGrid>
          </ShowMore>
        </Container>
      </Reveal>

      <PartnerStrip lang={lang} />
    </main>
  );
}
