import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n";
import { localPath } from "@/lib/greek-pages";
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
  return pageMetadata({
    lang,
    path: "/blog",
    title: {
      mk: "Водичи за Гевгелија: што да видите, каде да јадете, како да стигнете",
      en: "Gevgelija guides: what to see, where to eat, how to get there",
      el: "Οδηγοί για τη Γευγελή: σύνορα, αγορές, φαγητό και καζίνο",
    }[lang],
    description: {
      mk: "Водичи од локалци за Гевгелија: храна, излети, граничниот премин, сместување и настани.",
      en: "Local guides to Gevgelija: food, day trips, the border crossing, places to stay and events.",
      el: "Οδηγοί για επισκέπτες από την Ελλάδα: έγγραφα και τελωνείο, καύσιμα και αγορές, φαγητό, καζίνο και ξενοδοχεία στη Γευγελή.",
    }[lang],
  });
}

export default async function BlogIndex({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = ui(lang);
  const posts = await getAllBlogPosts(lang);
  const c = {
    mk: { title: "Водичи за Гевгелија", lead: "Што да видите, каде да јадете и како да стигнете, од луѓе што живеат тука.", cta: "Прочитај го водичот", more: "Други водичи", empty: "Сè уште нема објавени водичи. Додека ги пишуваме, разгледајте ги местата во градот." },
    en: { title: "Gevgelija guides", lead: "What to see, where to eat and how to get here, from people who live here.", cta: "Read the guide", more: "More guides", empty: "No guides are published yet. While we write them, browse the places in town." },
    el: { title: "Οδηγοί για τη Γευγελή", lead: "Τι χρειάζεστε στα σύνορα, πού να φάτε και πού να μείνετε, από ανθρώπους που ζουν εδώ.", cta: "Διαβάστε τον οδηγό", more: "Περισσότεροι οδηγοί", empty: "Δεν υπάρχουν ακόμη οδηγοί. Μέχρι να τους γράψουμε, δείτε τα μέρη της πόλης." },
  }[lang];
  // The visitor's travel guide leads when it exists; otherwise the newest post.
  const featured = posts.find((p) => p.slug === GUIDE_SLUGS.travel) ?? posts[0];
  const rest = posts.filter((p) => p !== featured);

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <Container className="flex flex-col gap-5 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.guides, path: "/blog" }]} />
        <PageHero
          src="/city/voz.webp"
          title={c.title}
          lead={c.lead}
        />
      </Container>

      {featured ? (
        <Container as="section" className="flex flex-col gap-14 md:gap-24">
          <FeaturedGuide post={featured} lang={lang} cta={c.cta} />
          {rest.length > 0 && (
            <Reveal className="flex flex-col gap-5 md:gap-10">
              <SectionHeading title={c.more} />
              <GuideList count={rest.length}>{rest.map((p) => <li key={p.id}><GuideTile post={p} lang={lang} row /></li>)}</GuideList>
            </Reveal>
          )}
        </Container>
      ) : (
        <Container>
          <EmptyState
            text={c.empty}
            href={localPath(lang, "/mesta")}
            linkLabel={t.seeAllPlaces}
          />
        </Container>
      )}

      <PartnerStrip lang={lang} />
    </main>
  );
}
