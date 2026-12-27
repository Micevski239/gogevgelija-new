import { notFound, permanentRedirect, redirect } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, type Locale } from "@/lib/i18n";
import { hasGreek, localPath } from "@/lib/greek-pages";
import { getCategoryBySlug, getListingCategories, getListingsByCategory } from "@/lib/content";
import { categoryCopy } from "@/lib/category-copy";
import { imageUrl, pageMetadata, withoutGluedDigit } from "@/lib/seo";
import { faqJsonLd, itemListJsonLd } from "@/lib/schema";
import { ui } from "@/lib/ui";
import { supabase } from "@/lib/supabase";
import { Breadcrumbs, CategoryTiles, Container, SectionHeading } from "@/components/blocks";
import { Faq, PageTitle, PartnerStrip } from "@/components/page-ui";
import { PlaceTile, TileGrid } from "@/components/tiles";
import JsonLd from "@/components/json-ld";
import { PlacesOpenLine } from "@/components/open-now";
import Reveal from "@/components/reveal";
import { READING, SECTION_TITLE } from "@/components/type";

export const revalidate = 86400;

export async function generateStaticParams() {
  const { data } = await supabase.from("categories").select("slug").eq("is_active", true).neq("applies_to", "event");
  return (data ?? []).filter((c) => c.slug).map((c) => ({ categorySlug: c.slug as string }));
}

async function load(slug: string, lang: Locale) {
  const category = await getCategoryBySlug(slug, lang);
  if (!category || category.appliesTo === "event") return null;
  const listings = await getListingsByCategory(category.id, lang);
  if (listings.length === 0) return "empty" as const; // no thin, empty category pages in the index
  return { category, listings, copy: categoryCopy(category.slug, category.name, listings, lang) };
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; categorySlug: string }> }): Promise<Metadata> {
  const { lang, categorySlug } = await params;
  if (!isLocale(lang) || (lang === "el" && !hasGreek(`/kategorija/${categorySlug}`))) return {};
  const data = await load(categorySlug, lang);
  if (!data || data === "empty") return {};
  const img = imageUrl(data.category.image) ?? imageUrl(data.listings[0]?.image);
  return pageMetadata({ lang, path: `/kategorija/${categorySlug}`, title: data.copy.metaTitle, description: data.copy.metaDescription, image: img });
}

export default async function CategoryPage({ params }: { params: Promise<{ lang: string; categorySlug: string }> }) {
  const { lang, categorySlug } = await params;
  if (!isLocale(lang)) notFound();
  // Greek exists only for the categories on its list; the proxy sends the others to English before this runs.
  if (lang === "el" && !hasGreek(`/kategorija/${categorySlug}`)) notFound();
  const data = await load(categorySlug, lang);
  // A category whose last place left keeps its address: visitors see all places until a new one joins it.
  if (data === "empty") redirect(localPath(lang, "/mesta"));
  if (!data) {
    const real = withoutGluedDigit(categorySlug);
    if (real && (await getCategoryBySlug(real, lang))) permanentRedirect(localPath(lang, `/kategorija/${real}`));
    notFound();
  }
  const { category, listings, copy } = data;
  const t = ui(lang);
  const c = {
    mk: { know: "што треба да знаете", faq: "Чести прашања", others: "Други категории", missing: "Вашиот бизнис го нема тука?", add: "Додајте го бесплатно или станете партнер и појавете се прв." },
    en: { know: "what to know", faq: "FAQ", others: "Other categories", missing: "Your business isn’t listed?", add: "Add it for free, or become a partner and appear first." },
    el: { know: "τι πρέπει να γνωρίζετε", faq: "Συχνές ερωτήσεις", others: "Άλλες κατηγορίες", missing: "Η επιχείρησή σας δεν είναι εδώ;", add: "Καταχωρίστε την επιχείρησή σας δωρεάν ή γίνετε συνεργάτης και εμφανιστείτε πρώτοι." },
  }[lang];
  const openRules = listings.flatMap((l) => (l.open ? [l.open] : []));
  const categories = await getListingCategories(lang);

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd data={[itemListJsonLd(lang, copy.heading, listings), faqJsonLd(copy.faqs)]} />

      <Container className="flex flex-col gap-5 pt-3 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.places, path: "/mesta" }, { name: category.name, path: `/kategorija/${category.slug}` }]} />
        <PageTitle title={copy.heading} lead={copy.lead}>
          <PlacesOpenLine rules={openRules} total={listings.length} lang={lang} />
        </PageTitle>
      </Container>

      <Container as="section" className="max-md:-mt-8 md:max-xl:-mt-11">
        <h2 className="sr-only">{copy.heading}</h2>
        <TileGrid count={listings.length}>
          {listings.map((l, i) => <li key={l.id}><PlaceTile listing={l} lang={lang} priority={i < 2} line="address" /></li>)}
        </TileGrid>
      </Container>

      {/* On a phone the other categories come before the reading. */}
      <Reveal className="max-md:order-1">
        <Container as="section" className="grid gap-10 md:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-4">
            <h2 className={SECTION_TITLE}>{`${category.name}: ${c.know}`}</h2>
            {copy.intro.map((p, i) => <p key={i} className={`${READING} text-foreground/85`}>{p}</p>)}
          </div>
          {copy.faqs.length > 0 && (
            <div className="flex flex-col gap-4">
              <h2 className={SECTION_TITLE}>{c.faq}</h2>
              <Faq items={copy.faqs} />
            </div>
          )}
        </Container>
      </Reveal>

      <Reveal>
        <Container as="section" className="flex flex-col gap-5 md:gap-10">
          <SectionHeading title={c.others} />
          <CategoryTiles lang={lang} categories={categories} active={category.slug} />
        </Container>
      </Reveal>

      <div className="max-md:order-2">
        <PartnerStrip
          lang={lang}
          title={c.missing}
          body={c.add}
        />
      </div>
    </main>
  );
}
