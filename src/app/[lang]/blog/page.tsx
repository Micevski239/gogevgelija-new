import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n";
import { getAllBlogPosts } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { GUIDE_SLUGS } from "@/lib/visitor-guide";
import { Breadcrumbs, Container, SectionHeading } from "@/components/blocks";
import { EmptyState, FeaturedGuide, PageHero, PartnerStrip } from "@/components/page-ui";
import { GuideList, GuideTile } from "@/components/tiles";
import Reveal from "@/components/reveal";

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const mk = lang === "mk";
  return pageMetadata({
    lang,
    path: "/blog",
    title: mk ? "Водичи за Гевгелија: што да видите, каде да јадете, како да стигнете" : "Gevgelija guides: what to see, where to eat, how to get there",
    description: mk
      ? "Водичи од локалци за Гевгелија: храна, излети, граничниот премин, сместување и настани."
      : "Local guides to Gevgelija: food, day trips, the border crossing, places to stay and events.",
  });
}

export default async function BlogIndex({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = ui(lang);
  const mk = lang === "mk";
  const posts = await getAllBlogPosts(lang);
  // The visitor's travel guide leads when it exists; otherwise the newest post.
  const featured = posts.find((p) => p.slug === GUIDE_SLUGS.travel) ?? posts[0];
  const rest = posts.filter((p) => p !== featured);

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <Container className="flex flex-col gap-5 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.guides, path: "/blog" }]} />
        <PageHero
          src="/city/voz.webp"
          title={mk ? "Водичи за Гевгелија" : "Gevgelija guides"}
          lead={mk ? "Што да видите, каде да јадете и како да стигнете, од луѓе што живеат тука." : "What to see, where to eat and how to get here, from people who live here."}
        />
      </Container>

      {featured ? (
        <Container as="section" className="flex flex-col gap-14 md:gap-24">
          <FeaturedGuide post={featured} lang={lang} cta={mk ? "Прочитај го водичот" : "Read the guide"} />
          {rest.length > 0 && (
            <Reveal className="flex flex-col gap-5 md:gap-10">
              <SectionHeading title={mk ? "Други водичи" : "More guides"} />
              <GuideList count={rest.length}>{rest.map((p) => <li key={p.id}><GuideTile post={p} lang={lang} row /></li>)}</GuideList>
            </Reveal>
          )}
        </Container>
      ) : (
        <Container>
          <EmptyState
            text={mk ? "Сè уште нема објавени водичи. Додека ги пишуваме, разгледајте ги местата во градот." : "No guides are published yet. While we write them, browse the places in town."}
            href={`/${lang}/mesta`}
            linkLabel={t.seeAllPlaces}
          />
        </Container>
      )}

      <PartnerStrip lang={lang} />
    </main>
  );
}
