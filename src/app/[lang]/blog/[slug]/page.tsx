import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n";
import { hasGreek, localPath } from "@/lib/greek-pages";
import { getAllBlogPosts, getBlogPostBySlug } from "@/lib/content";
import { imageUrl, pageMetadata, withoutGluedDigit, rotated } from "@/lib/seo";
import { articleJsonLd, faqJsonLd } from "@/lib/schema";
import { sectionFaqs, wasUpdated } from "@/lib/guide";
import { formatDate, ui } from "@/lib/ui";
import { supabase } from "@/lib/supabase";
import { Breadcrumbs, Container, Section } from "@/components/blocks";
import { AppStrip, BTN_ACCENT, PageTitle } from "@/components/page-ui";
import { GuideList, GuideTile, PlaceTile, TileGrid } from "@/components/tiles";
import JsonLd from "@/components/json-ld";
import LinkedText from "@/components/linked-text";
import { TrackContent } from "@/components/track";
import { READING, SECTION_TITLE } from "@/components/type";

export const revalidate = 86400;

export async function generateStaticParams() {
  const { data } = await supabase.from("blogs").select("slug").eq("is_active", true).eq("published", true);
  return (data ?? []).filter((b) => b.slug).map((b) => ({ slug: b.slug as string }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang) || (lang === "el" && !hasGreek(`/blog/${slug}`))) return {};
  const post = await getBlogPostBySlug(slug, lang);
  if (!post) return {};
  const meta = pageMetadata({ lang, path: `/blog/${post.slug}`, title: post.title, description: post.subtitle || post.content, image: imageUrl(post.image), type: "article" });
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: "article", publishedTime: post.createdAt, modifiedTime: post.updatedAt ?? undefined, authors: [post.author] },
  };
}

function Paragraphs({ text }: { text: string }) {
  const parts = text.split(/\n{2,}|\r\n\r\n/).map((p) => p.trim()).filter(Boolean);
  return <>{parts.map((p, i) => <p key={i} className="whitespace-pre-line"><LinkedText guide>{p}</LinkedText></p>)}</>;
}

export default async function BlogPostPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  if (lang === "el" && !hasGreek(`/blog/${slug}`)) notFound();
  const [post, all] = await Promise.all([getBlogPostBySlug(slug, lang), getAllBlogPosts(lang)]);
  if (!post) {
    const real = withoutGluedDigit(slug);
    if (real && (await getBlogPostBySlug(real, lang))) permanentRedirect(localPath(lang, `/blog/${real}`));
    notFound();
  }
  const t = ui(lang);
  const c = {
    mk: { updated: "ажурирано", places: "Места од овој водич", more: "Други водичи", app: "Гевгелија во твојот телефон", appBody: "Места, настани и попусти, со работно време и насоки." },
    en: { updated: "updated", places: "Places in this guide", more: "More guides", app: "Gevgelija on your phone", appBody: "Places, events and deals, with opening hours and directions." },
    el: { updated: "ενημερώθηκε στις", places: "Μέρη σε αυτόν τον οδηγό", more: "Περισσότεροι οδηγοί", app: "Η Γευγελή στο κινητό σας", appBody: "Μέρη, εκδηλώσεις και προσφορές, με ωράρια και οδηγίες διαδρομής." },
  }[lang];
  const hero = imageUrl(post.image);
  // Question-titled sections are already visible on the page, so they can be marked up as FAQ.
  const faqs = sectionFaqs(post.sections);
  const updated = wasUpdated(post.createdAt, post.updatedAt) ? post.updatedAt : null;
  // The guides that follow this one in the list: every guide is then linked from four others, not only the first four from all.
  const related = rotated(all, all.findIndex((p) => p.slug === post.slug) + 1).filter((p) => p.slug !== post.slug);
  const RELATED_MAX = 4;
  const facts = [
    post.author,
    updated ? `${c.updated} ${formatDate(updated, lang)}` : formatDate(post.createdAt, lang),
    t.readMin(post.readTimeMinutes),
  ].filter(Boolean).join(", ");
  const body = `prose-content ${READING} text-foreground/90`;
  const column = "mx-auto w-full max-w-[720px] md:max-xl:max-w-2xl";

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd data={[articleJsonLd(post, lang), faqs.length >= 2 ? faqJsonLd(faqs) : null]} />
      <TrackContent kind="blog" id={post.id} />

      <article className="flex flex-col gap-14 md:gap-24">
        <Container className="flex flex-col gap-5 pt-3 md:pt-6">
          <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.guides, path: "/blog" }, { name: post.title, path: `/blog/${post.slug}` }]} />
          <div className={`flex flex-col gap-5 ${hero ? "lg:max-xl:grid lg:max-xl:grid-cols-2 lg:max-xl:items-center lg:max-xl:gap-14 lg:max-xl:pt-2" : ""}`}>
            <PageTitle title={post.title} lead={post.subtitle || undefined} beside={Boolean(hero)}>
              <p className="text-sm text-muted">{facts}</p>
            </PageTitle>
            {hero && (
              <div className={`relative mt-2 aspect-[3/2] overflow-hidden rounded-card bg-surface-2 low:max-h-[70svh] md:mt-4 lg:max-xl:mt-0 lg:max-xl:max-w-none ${column}`}>
                <Image src={hero} alt={post.title} fill priority sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
              </div>
            )}
          </div>

          <div className={`flex flex-col gap-10 md:gap-12 ${hero ? "mt-5 md:mt-7" : "mt-2 md:mt-4"} ${column}`}>
            {post.content && <div className={`${body} text-foreground`}><Paragraphs text={post.content} /></div>}

            {post.sections.map((s, i) => (
              <section key={i} className="flex flex-col gap-4">
                {s.title && <h2 className={SECTION_TITLE}>{s.title}</h2>}
                <div className={body}><Paragraphs text={s.content} /></div>
              </section>
            ))}

            {post.ctaUrl && post.ctaTitle && (
              <div className="flex flex-col items-start gap-3 rounded-card bg-surface p-6 md:p-8">
                {post.ctaSubtitle && <p>{post.ctaSubtitle}</p>}
                <a href={post.ctaUrl} rel="noopener" className={BTN_ACCENT}>{post.ctaTitle}</a>
              </div>
            )}
          </div>
        </Container>

        {post.listings.length > 0 && (
          <Section title={c.places}>
            <TileGrid count={post.listings.length} phone="row">{post.listings.map((l) => <li key={l.id}><PlaceTile small listing={l} lang={lang} /></li>)}</TileGrid>
          </Section>
        )}
      </article>

      {related.length > 0 && (
        <Section title={c.more} href={related.length > RELATED_MAX ? localPath(lang, "/blog") : undefined} linkLabel={t.seeAll}>
          <GuideList few>{related.slice(0, RELATED_MAX).map((p) => <li key={p.id}><GuideTile post={p} lang={lang} row /></li>)}</GuideList>
        </Section>
      )}

      <AppStrip
        title={c.app}
        body={c.appBody}
      />
    </main>
  );
}
