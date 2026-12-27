import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
import { getAllBlogPosts, getAllEvents, getAllPromotions, getListingCategories } from "@/lib/content";
import { wantedFirst } from "@/lib/category-order";
import { GUIDE_SLUGS } from "@/lib/visitor-guide";
import { pageMetadata } from "@/lib/seo";
import { mobileAppJsonLd } from "@/lib/schema";
import { homeCopy } from "@/lib/home-copy";
import { ui } from "@/lib/ui";
import { CategoryTiles, Container, PartnerCta, Section, SectionHeading, SeeAllLink } from "@/components/blocks";
import { EventTile, PromoTile } from "@/components/tiles";
import ScrollRow from "@/components/scroll-row";
import { AppShowcase, HomeHero, TourGuide } from "@/components/home-sections";
import JsonLd from "@/components/json-ld";
import Reveal from "@/components/reveal";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const c = homeCopy(lang);
  return pageMetadata({ lang, path: "", absoluteTitle: true, title: c.metaTitle, description: c.metaDescription, image: "/city/biblioteka.webp" });
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = ui(lang);
  const c = homeCopy(lang);

  const [categories, events, promotions, posts] = await Promise.all([
    getListingCategories(lang),
    getAllEvents(lang),
    getAllPromotions(lang),
    getAllBlogPosts(lang),
  ]);
  // The three visitor guides first, then the newest other posts, three in all.
  const guideOrder: string[] = [GUIDE_SLUGS.travel, GUIDE_SLUGS.border, GUIDE_SLUGS.sights];
  // Greek has its own three guides, already in their order.
  const guides = lang === "el" ? posts.slice(0, 3) : [
    ...guideOrder.flatMap((s) => posts.filter((p) => p.slug === s)),
    ...posts.filter((p) => !guideOrder.includes(p.slug)),
  ].slice(0, 3);
  const counts = Object.fromEntries(categories.map((cat) => [cat.slug, cat.listingCount]));

  const rowPrev = { mk: "Претходни", en: "Previous", el: "Προηγούμενα" }[lang];
  const rowNext = { mk: "Следни", en: "Next", el: "Επόμενα" }[lang];
  // Events and deals have no Greek texts, so the Greek home page leaves both rows out.
  const upcoming = lang === "el" ? [] : events.filter((e) => !e.past);
  const activePromos = lang === "el" ? [] : promotions.filter((p) => !p.expired);
  const heroChips = wantedFirst(categories).slice(0, 5);

  // Every category is already on the page, so its button leads to all places instead of repeating "see all".
  const placesTotal = categories.reduce((n, cat) => n + cat.ownCount, 0);
  const allPlacesLabel = { mk: `Сите места (${placesTotal})`, en: `All places (${placesTotal})`, el: `Όλα τα μέρη (${placesTotal})` }[lang];
  // "See all" only when the row cannot show everything.
  const ROW_MAX = 12;
  const moreEvents = upcoming.length > ROW_MAX;
  const moreDeals = activePromos.length > ROW_MAX;
  const both = upcoming.length > 0 && activePromos.length > 0;
  // As wide as a tile is in its row (scroll-row.tsx).
  const rowSizes = "(min-width: 1536px) 300px, (min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, (min-width: 640px) 44vw, calc(72vw - 22px)";

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd data={[mobileAppJsonLd(lang)]} />

      <HomeHero lang={lang} chips={heroChips} />

      <Reveal>
      <Section title={c.categoriesShort} href={localPath(lang, "/mesta")} linkLabel={allPlacesLabel}>
        <CategoryTiles lang={lang} categories={categories} />
      </Section>
      </Reveal>

      {(upcoming.length > 0 || activePromos.length > 0) && (
        <Reveal>
        <Container as="section" className={`grid gap-14 md:gap-24 ${both ? "lg:grid-cols-2 lg:gap-x-14 xl:gap-x-28" : "mx-auto max-w-3xl"}`}>
          {upcoming.length > 0 && (
            <div className="flex min-w-0 flex-col gap-5 md:gap-10">
              <SectionHeading title={c.upcomingTitle} href={moreEvents ? localPath(lang, "/nastani") : undefined} linkLabel={t.seeAll} />
              <ScrollRow half={both} toEnd={upcoming.map((e) => e.running)} label={c.upcomingTitle} prevLabel={rowPrev} nextLabel={rowNext} footer={moreEvents ? <SeeAllLink href={localPath(lang, "/nastani")} label={t.seeAll} /> : undefined}>
                {upcoming.slice(0, ROW_MAX).map((e) => <EventTile key={e.id} event={e} lang={lang} sizes={rowSizes} />)}
              </ScrollRow>
            </div>
          )}
          {activePromos.length > 0 && (
            <div className="flex min-w-0 flex-col gap-5 md:gap-10">
              <SectionHeading title={c.dealsTitle} href={moreDeals ? localPath(lang, "/promocii") : undefined} linkLabel={t.seeAll} />
              <ScrollRow half={both} label={c.dealsTitle} prevLabel={rowPrev} nextLabel={rowNext} footer={moreDeals ? <SeeAllLink href={localPath(lang, "/promocii")} label={t.seeAll} /> : undefined}>
                {activePromos.slice(0, ROW_MAX).map((p) => <PromoTile key={p.id} promo={p} lang={lang} sizes={rowSizes} />)}
              </ScrollRow>
            </div>
          )}
        </Container>
        </Reveal>
      )}

      <Reveal><TourGuide lang={lang} guides={guides} counts={counts} /></Reveal>
      <Reveal><AppShowcase lang={lang} /></Reveal>
      <Reveal><PartnerCta lang={lang} /></Reveal>
    </main>
  );
}
