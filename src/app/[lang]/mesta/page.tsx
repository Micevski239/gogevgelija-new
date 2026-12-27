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
  const mk = lang === "mk";
  return pageMetadata({
    lang,
    path: "/mesta",
    title: mk ? `Места во Гевгелија: ${listings.length} ресторани, кафулиња, хотели и услуги` : `Places in Gevgelija: ${listings.length} restaurants, cafés, hotels and services`,
    description: mk
      ? `Сите ${listings.length} места на GoGevgelija во ${categories.length} категории, со работно време, мени и насоки: ${categories.slice(0, 5).map((c) => c.name.toLowerCase()).join(", ")} и повеќе.`
      : `All ${listings.length} places on GoGevgelija across ${categories.length} categories, with opening hours, menus and directions: ${categories.slice(0, 5).map((c) => c.name.toLowerCase()).join(", ")} and more.`,
  });
}

export default async function PlacesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = ui(lang);
  const mk = lang === "mk";
  const [listings, categories] = await Promise.all([getAllListings(lang), getListingCategories(lang)]);
  const title = mk ? "Места во Гевгелија" : "Places in Gevgelija";

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd data={itemListJsonLd(lang, title, listings)} />

      <Container className="flex flex-col gap-5 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.places, path: "/mesta" }]} />
        <PageHero
          src="/city/postojka.webp"
          title={title}
          lead={mk
            ? `${listings.length} места, со работно време, телефон и насоки.`
            : `${listings.length} places, with opening hours, phone numbers and directions.`}
        >
          <div className="mt-2 flex w-full justify-center">
            <SearchForm lang={lang} idSuffix="-places" />
          </div>
        </PageHero>
      </Container>

      <Container as="section" className="flex flex-col gap-5 md:gap-10">
        <SectionHeading title={mk ? "Категории" : "Categories"} />
        <CategoryTiles lang={lang} categories={categories} />
      </Container>

      {/* One grid of every place (featured first, as the data comes), so small categories don't leave half-empty rows. */}
      <Reveal>
        <Container as="section" className="flex flex-col gap-5 md:gap-10">
          <SectionHeading title={t.seeAllPlaces} />
          <ShowMore first={12} count={listings.length} label={mk ? `Прикажи ги сите ${listings.length} места` : `Show all ${listings.length} places`}>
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
