import { notFound, permanentRedirect, redirect } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n";
import { hasGreek, localPath } from "@/lib/greek-pages";
import { getListingBySlug, getListingRelations } from "@/lib/content";
import { imageUrl, pageMetadata, withoutGluedDigit } from "@/lib/seo";
import { listingJsonLd } from "@/lib/schema";
import { otherName, trialMeta } from "@/lib/place-names";
import { categoryHeading } from "@/lib/category-copy";
import { pastAfter } from "@/lib/dates";
import { ui } from "@/lib/ui";
import { supabase } from "@/lib/supabase";
import { Breadcrumbs, Container, Section } from "@/components/blocks";
import { AppStrip } from "@/components/page-ui";
import PhotoGallery from "@/components/photo-gallery";
import { CheckList, ColSection, MenuList, PlaceInfoCard, placeCopy } from "@/components/place-detail-ui";
import { EventTile, GuideList, GuideTile, PlaceTile, PromoTile, TileGrid, WIDE_SIZES } from "@/components/tiles";
import JsonLd from "@/components/json-ld";
import { WhileUpcoming, WhileValid } from "@/components/live-status";
import { TrackContent } from "@/components/track";
import { PAGE_TITLE, READING } from "@/components/type";

export const revalidate = 86400;

export async function generateStaticParams() {
  const { data } = await supabase.from("listings").select("slug").eq("is_active", true);
  return (data ?? []).filter((l) => l.slug).map((l) => ({ slug: l.slug as string }));
}

/**
 * Places that left the guide but still stand in search results: the visitor gets the place's category instead of a 404.
 * Temporary, so the address works again by itself if the place comes back.
 */
const LEFT: Record<string, string> = { "drabizo-fitness-center": "/kategorija/fitness" };

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang) || (lang === "el" && !hasGreek(`/mesta/${slug}`))) return {};
  const l = await getListingBySlug(slug, lang);
  if (!l) return {};
  const cat = l.category?.name;
  const named = `${l.title}${cat ? `, ${cat.toLowerCase()}` : ""}`;
  const title = { mk: `${named} во Гевгелија`, en: `${named} in Gevgelija`, el: `${named} στη Γευγελή` }[lang];
  const facts = {
    mk: `Работно време, ${l.menu.length ? "мени и цени, " : ""}контакт и насоки.`,
    en: `Opening hours, ${l.menu.length ? "menu and prices, " : ""}contact and directions.`,
    el: `Ωράριο, ${l.menu.length ? "μενού και τιμές, " : ""}στοιχεία επικοινωνίας και οδηγίες διαδρομής.`,
  }[lang];
  const description = l.description ? `${l.description} ${facts}` : `${l.title}${l.address ? `, ${l.address}` : ""}. ${facts}`;
  const trial = trialMeta(l, lang, facts);
  if (trial) return pageMetadata({ lang, path: `/mesta/${l.slug}`, ...trial, absoluteTitle: true, image: imageUrl(l.image) });
  return pageMetadata({ lang, path: `/mesta/${l.slug}`, title, description, image: imageUrl(l.image) });
}

export default async function ListingPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  // Greek exists only for the places on its list; the proxy sends the others to English before this runs.
  if (lang === "el" && !hasGreek(`/mesta/${slug}`)) notFound();
  const listing = await getListingBySlug(slug, lang);
  if (!listing) {
    const real = withoutGluedDigit(slug);
    if (real && (await getListingBySlug(real, lang))) permanentRedirect(localPath(lang, `/mesta/${real}`));
    if (LEFT[slug]) redirect(`/${lang}${LEFT[slug]}`);
    notFound();
  }
  const { promotions, events, guides, similar, mixed } = await getListingRelations(listing, lang);
  const t = ui(lang);
  const c = placeCopy(lang);
  const mk = lang === "mk";
  const latinName = otherName(listing);
  const images = [...new Set(listing.images.map(imageUrl).filter((v): v is string => Boolean(v)))];
  const paragraphs = listing.description.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const hasInfo = Boolean(listing.hours || listing.phoneNumber || listing.googleMapsUrl || listing.address || listing.websiteUrl || listing.instagramUrl || listing.facebookUrl);
  // One photo stands beside the text (on an upright tablet beside the info card, the text under it); two or more get their own row above it.
  const single = images.length === 1;
  // On an upright tablet a card with hours is tall enough for the text to go on beside it; without them the text gets the whole width.
  const beside = single && Boolean(listing.hours);
  const columns = single
    ? "md:max-lg:grid-cols-[minmax(0,1fr)_340px] md:max-lg:grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_360px] xl:gap-x-14"
    : "lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-x-16";
  // The section goes away with its last item; anything without an end date keeps it.
  const lastDeal = promotions.some((p) => !p.validUntil) ? null : promotions.map((p) => p.validUntil!).sort().at(-1) ?? null;
  const eventEnds = events.map((e) => pastAfter(e.date));
  const lastEvent = eventEnds.includes(null) ? null : Math.max(...(eventEnds as number[]));
  const categoryTitle = listing.category ? categoryHeading(listing.category.slug, listing.category.name, lang) : "";

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd data={listingJsonLd(listing, lang)} />
      <TrackContent kind="listing" id={listing.id} />

      <Container className="flex flex-col gap-5 pt-3 md:pt-6">
        <Breadcrumbs
          lang={lang}
          crumbs={[
            { name: t.nav.places, path: "/mesta" },
            ...(listing.category ? [{ name: listing.category.name, path: `/kategorija/${listing.category.slug}` }] : []),
            { name: listing.title, path: `/mesta/${listing.slug}` },
          ]}
        />
        <h1 className={PAGE_TITLE}>{listing.title}</h1>
        {/* The name as the place writes it in Latin, for people who know it from its sign or its profiles. */}
        {mk && latinName && <p className="-mt-3 text-sm text-muted md:text-base">{latinName}</p>}

        {/* Source order is the phone's order: photos, then call and directions, then the text. */}
        <div className={`grid gap-8 md:mt-3 lg:gap-x-12 lg:gap-y-14 ${hasInfo ? columns : ""}`}>
          {images.length > 0 && (
            <div className="min-w-0 lg:col-start-1 lg:row-start-1">
              <PhotoGallery images={images} title={listing.title} lang={lang} />
            </div>
          )}

          {hasInfo && (
            <aside aria-label={c.contact} className={`min-w-0 lg:sticky lg:top-24 lg:max-xl:top-20 lg:row-start-1 lg:self-start ${single ? `md:max-lg:col-start-2 md:max-lg:row-start-1 md:max-lg:self-start lg:col-start-3 ${beside ? "md:max-lg:row-span-2 md:max-lg:portrait:sticky md:max-lg:portrait:top-20" : ""}` : "lg:col-start-2 lg:row-span-2"}`}>
              <PlaceInfoCard listing={listing} events={events} lang={lang} wide={!single} />
            </aside>
          )}

          {/* Beside one photo there is room for one column of prices, not two, until the screen is a computer's. Where an upright
              tablet has this under a card as wide as the page, its parts look like the sections that follow: centred titles, one gap. */}
          <div className={`flex min-w-0 flex-col gap-14 ${images.length > 0 || hasInfo ? "max-md:mt-6" : ""} md:max-lg:empty:hidden ${beside ? "md:max-lg:[&_ul]:grid-cols-1" : "md:max-lg:col-span-full md:max-lg:mt-16 md:max-lg:gap-24 md:max-lg:[&>section]:gap-10 md:max-lg:[&>section>h2]:text-center"} ${single ? "lg:max-xl:[&_ul]:grid-cols-1 lg:col-start-2 lg:row-start-1" : images.length > 0 ? "lg:col-start-1 lg:row-start-2" : "lg:col-start-1 lg:row-start-1"}`}>
            {(paragraphs.length > 0 || listing.tags.length > 0) && (
              <ColSection title={c.about(listing.title)}>
                {paragraphs.length > 0 && (
                  <div className={`prose-content flex max-w-3xl flex-col xl:gap-4 ${READING} text-foreground/85`}>
                    {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                  </div>
                )}
                {listing.tags.length > 0 && <p className="max-w-3xl text-muted">{listing.tags.join(", ")}</p>}
              </ColSection>
            )}

            {listing.menu.length > 0 && <MenuList listing={listing} lang={lang} />}

            {listing.amenities.length > 0 && (
              <ColSection title={listing.amenitiesTitle || c.amenities}>
                <CheckList items={listing.amenities} />
              </ColSection>
            )}
          </div>
        </div>
      </Container>

      {promotions.length > 0 && (
        <WhileValid until={lastDeal}>
          <Section title={t.promotionsHere}>
            <TileGrid count={promotions.length} phone="wide">{promotions.map((p) => <WhileValid key={p.id} until={p.validUntil}><li><PromoTile promo={p} lang={lang} sizes={WIDE_SIZES} /></li></WhileValid>)}</TileGrid>
          </Section>
        </WhileValid>
      )}

      {events.length > 0 && (
        <WhileUpcoming until={lastEvent}>
          <Section title={t.eventsHere}>
            <TileGrid count={events.length} phone="wide">{events.map((e) => <WhileUpcoming key={e.id} until={pastAfter(e.date)}><li><EventTile event={e} lang={lang} poster="small" sizes={WIDE_SIZES} /></li></WhileUpcoming>)}</TileGrid>
          </Section>
        </WhileUpcoming>
      )}

      {similar.length > 0 && listing.category && (
        <Section title={categoryTitle} href={localPath(lang, `/kategorija/${listing.category.slug}`)} linkLabel={t.seeAll} below={mixed ? { title: { mk: "Други места во Гевгелија", en: "More places in Gevgelija", el: "Περισσότερα μέρη στη Γευγελή" }[lang], href: localPath(lang, "/mesta") } : undefined}>
          <TileGrid count={similar.length} phone="row">{similar.map((l) => <li key={l.id}><PlaceTile small listing={l} lang={lang} line={mixed ? "mixed" : "address"} /></li>)}</TileGrid>
        </Section>
      )}

      {guides.length > 0 && (
        <Section title={t.guidesHere} href={guides.length > 4 ? localPath(lang, "/blog") : undefined} linkLabel={t.seeAll}>
          <GuideList few={guides.length > 3} count={guides.length > 3 ? 0 : guides.length}>{guides.slice(0, 4).map((p) => <li key={p.id}><GuideTile post={p} lang={lang} row /></li>)}</GuideList>
        </Section>
      )}

      <AppStrip title={t.save} body={c.appBody(listing.title)} />
    </main>
  );
}
