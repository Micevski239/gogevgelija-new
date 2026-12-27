import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isFullLocale } from "@/lib/i18n";
import { getListingCategories, search } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { Breadcrumbs, CategoryTiles, Container, SearchForm, Section, SectionHeading } from "@/components/blocks";
import { BTN_LINE, EmptyState, OVER, PageTitle } from "@/components/page-ui";
import { EventTile, PlaceTile, PromoTile, TileGrid } from "@/components/tiles";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isFullLocale(lang)) return {};
  // Search result pages are thin and endless; keep them out of the index.
  return pageMetadata({ lang, path: "/prebaruvanje", title: ui(lang).searchLabel, description: ui(lang).footerBlurb, noindex: true });
}

export default async function SearchPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string | string[] }> }) {
  const { lang } = await params;
  if (!isFullLocale(lang)) notFound();
  const { q: raw } = await searchParams;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").trim();
  const t = ui(lang);
  const mk = lang === "mk";
  const results = q ? await search(q, lang) : { listings: [], events: [], promotions: [] };
  const total = results.listings.length + results.events.length + results.promotions.length;
  const nothing = mk ? "Нема резултати. Пробајте со друг збор, на пример „пица“ или „хотел“." : "No results. Try another word, like “pizza” or “hotel”.";
  const found = mk ? `${total} ${total === 1 ? "резултат" : "резултати"}` : `${total} ${total === 1 ? "result" : "results"}`;
  // With nothing to show, offer the categories instead.
  const categories = total === 0 ? await getListingCategories(lang) : [];

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <Container className="flex flex-col gap-5 pt-3 md:pt-6 md:max-xl:-mb-11">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.searchLabel, path: "/prebaruvanje" }]} />
        {/* A phone shows only the word, so it stays on one line, and how many results under it; a tablet has both in the title.
            That nothing was found they say once, here (the box further down is hidden there). */}
        <PageTitle
          title={!q ? t.searchLabel : (
            <>
              {total > 0 && <span className="max-md:sr-only xl:hidden">{found} {mk ? "за" : "for"} </span>}
              <span className={total > 0 ? "max-xl:hidden" : "max-md:sr-only"}>{mk ? "Резултати за " : "Results for "}</span>
              {mk ? `„${q}“` : `“${q}”`}
            </>
          )}
          lead={!q ? (mk ? "Места, настани и промоции во Гевгелија." : "Places, events and deals in Gevgelija.") : total ? found : <><span className="max-xl:hidden">{found}</span><span className="xl:hidden">{nothing}</span></>}
          leadClass={total ? "md:max-xl:hidden" : ""}
        >
          <SearchForm lang={lang} defaultValue={q} tone="light" idSuffix="-page" />
        </PageTitle>
      </Container>

      {results.listings.length > 0 && (
        <Section title={t.nav.places}>
          <TileGrid count={results.listings.length} phone="list">{results.listings.map((l, i) => <li key={l.id}><PlaceTile row listing={l} lang={lang} priority={i < 2} /></li>)}</TileGrid>
        </Section>
      )}
      {results.events.length > 0 && (
        <Section title={t.nav.events}>
          <TileGrid count={results.events.length} phone="list">{results.events.map((e) => <li key={e.id} className={e.past ? OVER : undefined}><EventTile row event={e} lang={lang} poster /></li>)}</TileGrid>
        </Section>
      )}
      {results.promotions.length > 0 && (
        <Section title={t.nav.promotions}>
          <TileGrid count={results.promotions.length} phone="list">{results.promotions.map((p) => <li key={p.id} className={p.expired ? OVER : undefined}><PromoTile row promo={p} lang={lang} /></li>)}</TileGrid>
        </Section>
      )}

      {total === 0 && (
        <Container as="section" className="flex flex-col gap-14 md:gap-20">
          {q && (
            <div className="max-xl:hidden"><EmptyState text={nothing} href={`/${lang}/mesta`} linkLabel={t.seeAllPlaces} /></div>
          )}
          {categories.length > 0 && (
            <div className="flex flex-col gap-5 md:gap-10">
              <SectionHeading title={q ? (mk ? "Или изберете категорија" : "Or pick a category") : (mk ? "Категории" : "Categories")} />
              <CategoryTiles lang={lang} categories={categories} />
              {/* Search looks only through places, events and deals; the airport, the train and the weather are in the guides. */}
              {q && <Link href={`/${lang}/blog`} className={`${BTN_LINE} w-fit self-center max-md:mt-3 xl:hidden`}>{mk ? "Сите водичи" : "All guides"}</Link>}
            </div>
          )}
        </Container>
      )}
    </main>
  );
}
