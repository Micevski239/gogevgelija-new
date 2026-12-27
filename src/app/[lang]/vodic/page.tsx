import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isFullLocale } from "@/lib/i18n";
import { getAllBlogPosts, getAllListings, getBlogPostBySlug, getListingCategories } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { faqJsonLd } from "@/lib/schema";
import { isQuestionTitle, sectionFaqs } from "@/lib/guide";
import { BORDER_CAMERAS_URL } from "@/lib/site";
import { GUIDE_SLUGS, VISITOR_GROUPS, guideCopy, twoParts } from "@/lib/visitor-guide";
import { Breadcrumbs, Container, PanelPhoto, Section, SectionHeading } from "@/components/blocks";
import { BTN, BTN_LINE, Faq, JumpLinks, PageHero, PartnerStrip, TextColumns } from "@/components/page-ui";
import { GuideList, GuideTile, PlaceRow } from "@/components/tiles";
import { ArrowIcon } from "@/components/icons";
import JsonLd from "@/components/json-ld";
import Reveal from "@/components/reveal";
import { SMALL_TITLE } from "@/components/type";

export const revalidate = 86400;

/** On a tablet the four groups stand in two columns of the same height: two places above three, four above one. */
const SPOT: Record<string, string> = {
  prestoj: "md:max-xl:col-start-1 md:max-xl:row-start-1",
  shoping: "md:max-xl:col-start-1 md:max-xl:row-start-2 md:max-xl:row-span-2",
  hrana: "md:max-xl:col-start-2 md:max-xl:row-start-1 md:max-xl:row-span-2",
  stomatolozi: "md:max-xl:col-start-2 md:max-xl:row-start-3",
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isFullLocale(lang)) return {};
  const g = guideCopy(lang);
  return pageMetadata({ lang, path: "/vodic", title: g.metaTitle, description: g.metaDescription, image: "/city/biblioteka.webp" });
}

export default async function VisitorGuide({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isFullLocale(lang)) notFound();
  const g = guideCopy(lang);

  const [border, travel, sights, posts, listings, categories] = await Promise.all([
    getBlogPostBySlug(GUIDE_SLUGS.border, lang),
    getBlogPostBySlug(GUIDE_SLUGS.travel, lang),
    getBlogPostBySlug(GUIDE_SLUGS.sights, lang),
    getAllBlogPosts(lang),
    getAllListings(lang),
    getListingCategories(lang),
  ]);

  const faqs = border ? sectionFaqs(border.sections) : [];
  const groups = VISITOR_GROUPS.flatMap((grp) => {
    const cat = categories.find((c) => c.slug === grp.slug);
    if (!cat || cat.listingCount === 0) return [];
    return [{ ...grp, name: cat.name, count: cat.listingCount, places: listings.filter((l) => l.category?.slug === grp.slug).slice(0, 4) }];
  });
  // Question-titled sections are FAQs (opening hours, distances), not places, so they stay in the guide itself.
  const sightSections = (sights?.sections ?? []).filter((s) => s.title && s.content && !isQuestionTitle(s.title));
  const practical = (travel?.sections ?? []).filter((s) => s.title && s.content);

  // On a phone the four groups of places are one link, so that all of them fit in two rows.
  const jumps: { href: string; label: string; on?: string }[] = [
    ...(faqs.length > 0 ? [{ href: "#granica", label: g.border }] : []),
    ...(sightSections.length > 0 ? [{ href: "#vidi", label: g.sights }] : []),
    ...(groups.length > 0 ? [{ href: "#mesta", label: g.placesShort, on: "md:hidden" }] : []),
    ...groups.map((grp) => ({ href: `#${grp.anchor}`, label: grp.name, on: "max-md:hidden" })),
    ...(practical.length > 0 ? [{ href: "#prakticno", label: g.practical }] : []),
    { href: "#itni", label: g.emergency, on: "md:hidden" },
  ];

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd data={faqs.length >= 2 ? faqJsonLd(faqs) : null} />

      <Container className="flex flex-col gap-5 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: g.title, path: "/vodic" }]} />
        <PageHero src="/city/biblioteka.webp" position="50% 54%" title={g.title} lead={g.intro} leadClass="max-md:hidden">
          <JumpLinks links={jumps} label={g.jumpLabel} />
        </PageHero>
      </Container>

      {faqs.length > 0 && (
        <Container as="section" id="granica" className="flex flex-col gap-5 md:gap-10">
          <SectionHeading title={g.borderTitle} subtitle={g.borderBody} subtitleClass="max-md:hidden" href={border ? `/${lang}/blog/${border.slug}` : undefined} linkLabel={g.borderGuideShort} />
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
            <Faq items={faqs.map((f) => ({ q: f.q, a: border!.sections.find((s) => s.title.trim() === f.q)!.content.trim() }))} />
            <a href={BORDER_CAMERAS_URL} rel="noopener" className="group relative isolate flex flex-col items-start gap-3 overflow-hidden rounded-card bg-foreground p-6 text-white max-lg:order-first md:p-8 lg:max-xl:min-h-[24.25rem] lg:max-xl:justify-end">
              <PanelPhoto src="/city/postojka.webp" tone="dark" />
              <h3 className="text-xl font-bold">{g.camerasTitle}</h3>
              <span className="text-white/85">{g.camerasBody}</span>
              <span className="mt-2 inline-flex min-h-12 items-center rounded-full bg-accent px-6 text-base font-bold transition group-hover:bg-accent-strong">{g.camerasCta}</span>
            </a>
          </div>
          {border && <div className="flex justify-center max-md:hidden"><Link href={`/${lang}/blog/${border.slug}`} className={BTN_LINE}>{g.borderGuide}</Link></div>}
        </Container>
      )}

      {sightSections.length > 0 && sights && (
        <Reveal>
          <Container as="section" id="vidi" className="flex flex-col gap-5 md:gap-10">
            <SectionHeading title={g.sights} subtitle={g.sightsBody} subtitleClass="max-md:hidden" href={`/${lang}/blog/${sights.slug}`} linkLabel={g.sightsGuide} />
            <TextColumns fold items={sightSections.map((s) => ({ title: s.title, ...twoParts(s.content) }))} />
            <div className="flex justify-center max-md:hidden"><Link href={`/${lang}/blog/${sights.slug}`} className={BTN_LINE}>{g.sightsGuide}</Link></div>
          </Container>
        </Reveal>
      )}

      {groups.length > 0 && (
        <Reveal>
          <Container as="section" id="mesta" className="flex flex-col gap-5 md:gap-10">
            <SectionHeading title={g.places} subtitle={g.placesBody} subtitleClass="max-md:hidden" />
            <div className="grid gap-10 md:grid-cols-2 md:gap-x-10 md:gap-y-14 lg:gap-x-16">
              {groups.map((grp) => (
                <section key={grp.slug} id={grp.anchor} className={`flex flex-col gap-1 ${groups.length === 4 ? SPOT[grp.anchor] : ""}`}>
                  <div className="flex items-center justify-between gap-4 border-b border-border max-xl:min-h-11">
                    <h3 className="text-lg font-bold">{grp.name}</h3>
                    {grp.count > grp.places.length && <Link href={`/${lang}/kategorija/${grp.slug}`} className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-end gap-1 text-sm font-bold text-accent">{g.allIn} {grp.count}<ArrowIcon size={15} className="max-xl:hidden" /></Link>}
                  </div>
                  <ul className="divide-y divide-border">{grp.places.map((l) => <li key={l.id}><PlaceRow listing={l} lang={lang} /></li>)}</ul>
                </section>
              ))}
            </div>
          </Container>
        </Reveal>
      )}

      {practical.length > 0 && travel && (
        <Reveal>
          <Container as="section" id="prakticno" className="flex flex-col gap-5 md:gap-10">
            <SectionHeading title={g.practical} subtitle={g.practicalBody} subtitleClass="max-md:hidden" />
            <TextColumns fold items={practical.map((s) => ({ title: s.title, ...twoParts(s.content) }))} />
            <div className="flex justify-center max-md:hidden"><Link href={`/${lang}/blog/${travel.slug}`} className={BTN_LINE}>{g.practicalGuide}</Link></div>
          </Container>
        </Reveal>
      )}

      {/* Emergency numbers: tap one to call it. */}
      <Container as="section" id="itni">
        <div className="flex flex-col gap-5 rounded-card bg-accent px-6 py-7 text-white md:px-10 md:py-9">
          <h2 className={SMALL_TITLE}>{g.emergency}</h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
            {g.emergencyItems.map((e) => (
              <li key={e.n}>
                <a href={`tel:${e.n}`} className="flex flex-col gap-0.5 rounded-thumb transition hover:opacity-80">
                  <span className="text-3xl font-bold tabular-nums">{e.n}</span>
                  <span className="text-white/85">{e.label}</span>
                </a>
              </li>
            ))}
          </ul>
          {posts.some((p) => p.slug === GUIDE_SLUGS.numbers) && <Link href={`/${lang}/blog/${GUIDE_SLUGS.numbers}`} className={`${BTN} self-start bg-white text-accent xl:hidden`}>{g.moreNumbers}</Link>}
        </div>
      </Container>

      {posts.length > 0 && (
        <Section title={g.allGuides} href={`/${lang}/blog`} linkLabel={g.seeGuides(posts.length)}>
          <GuideList few>{posts.slice(0, 4).map((p) => <li key={p.id}><GuideTile post={p} lang={lang} row /></li>)}</GuideList>
        </Section>
      )}

      <PartnerStrip lang={lang} />
    </main>
  );
}
