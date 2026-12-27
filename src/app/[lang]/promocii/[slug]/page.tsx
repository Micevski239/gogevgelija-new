import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { isFullLocale } from "@/lib/i18n";
import { getAllPromotions, getPromotionBySlug } from "@/lib/content";
import { imageUrl, pageMetadata, withoutGluedDigit } from "@/lib/seo";
import { promotionJsonLd } from "@/lib/schema";
import { formatDate, ui } from "@/lib/ui";
import { supabase } from "@/lib/supabase";
import { Breadcrumbs, Container, Section } from "@/components/blocks";
import { AppStrip, BTN_ACCENT, BTN_WAY, DETAIL_ACTIONS, DetailImage, DetailLayout, Fact, FactPlaces, Facts, OverNotice, TextLines } from "@/components/page-ui";
import { fullAddress } from "@/components/place-detail-ui";
import { PromoTile, TileGrid } from "@/components/tiles";
import CopyCode from "@/components/copy-code";
import { NavIcon, PhoneIcon } from "@/components/icons";
import JsonLd from "@/components/json-ld";
import { tel } from "@/components/linked-text";
import { WhileValid } from "@/components/live-status";
import { TrackContent } from "@/components/track";

export const revalidate = 86400;

export async function generateStaticParams() {
  const { data } = await supabase.from("promotions").select("slug").eq("is_active", true);
  return (data ?? []).filter((p) => p.slug).map((p) => ({ slug: p.slug as string }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isFullLocale(lang)) return {};
  const p = await getPromotionBySlug(slug, lang);
  if (!p) return {};
  const mk = lang === "mk";
  const at = p.listings[0]?.title;
  const title = `${p.title}${at ? `, ${at}` : ""}${mk ? " (Гевгелија)" : " (Gevgelija)"}`;
  const description = p.description || (mk ? `${p.title}${at ? ` во ${at}` : ""}, Гевгелија.` : `${p.title}${at ? ` at ${at}` : ""}, Gevgelija.`);
  // An expired deal stays reachable for people with the link but drops out of search results.
  return pageMetadata({ lang, path: `/promocii/${p.slug}`, title, description, image: imageUrl(p.image), noindex: p.expired });
}

export default async function PromotionPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isFullLocale(lang)) notFound();
  const [promo, all] = await Promise.all([getPromotionBySlug(slug, lang), getAllPromotions(lang)]);
  if (!promo) {
    const real = withoutGluedDigit(slug);
    if (real && (await getPromotionBySlug(real, lang))) permanentRedirect(`/${lang}/promocii/${real}`);
    notFound();
  }
  const t = ui(lang);
  const mk = lang === "mk";
  const hero = imageUrl(promo.image ?? promo.thumbnailImage);
  const paragraphs = promo.description.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const address = promo.address || promo.listings[0]?.address;
  const validLabel = mk ? "Важи до" : "Valid until";
  const phone = promo.phoneNumber;
  // The page is cached for a day, so the browser checks the end date again.
  const life = { until: promo.validUntil, expired: promo.expired };
  const related = all.filter((p) => !p.expired && p.id !== promo.id).slice(0, 6);

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd data={promotionJsonLd(promo, lang)} />
      <TrackContent kind="promotion" id={promo.id} />

      <Container className="flex flex-col gap-5 pt-3 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.promotions, path: "/promocii" }, { name: promo.title, path: `/promocii/${promo.slug}` }]} />
        <DetailLayout
          title={promo.title}
          notice={<WhileValid {...life} after={<OverNotice>{mk ? "Оваа промоција истече и повеќе не важи." : "This deal has expired and no longer applies."}</OverNotice>}>{null}</WhileValid>}
          image={hero && (
            <WhileValid {...life} after={<DetailImage src={hero} alt={promo.title} lang={lang} square className="opacity-70 grayscale" />}>
              <DetailImage src={hero} alt={promo.title} lang={lang} square />
            </WhileValid>
          )}
        >
          {promo.discountCode && (
            <WhileValid {...life}>
              <CopyCode
                code={promo.discountCode}
                label={mk ? "Код за попуст" : "Discount code"}
                hint={mk ? "Покажи го кодот при плаќање." : "Show the code when you pay."}
                copyLabel={mk ? "Копирај" : "Copy"}
                copiedLabel={mk ? "Копирано" : "Copied"}
              />
            </WhileValid>
          )}

          {paragraphs.length > 0 && <TextLines lines={paragraphs} />}

          <Facts beside={Boolean(hero)}>
            {promo.validUntil && <Fact label={validLabel}>{formatDate(promo.validUntil, lang)}</Fact>}
            {promo.listings.length > 0 && <Fact label={t.whereAt}><FactPlaces lang={lang} places={promo.listings.map((l) => ({ href: `/${lang}/mesta/${l.slug}`, title: l.title, open: l.open }))} /></Fact>}
            {address && <Fact label={t.address}>{fullAddress(address, lang)}</Fact>}
            {phone && <Fact label={t.phone}><a href={tel(phone)} data-track="call" className="tabular-nums max-xl:-my-2.5 max-xl:inline-block max-xl:py-2.5 max-xl:text-accent">{phone}</a></Fact>}
          </Facts>

          {(phone || promo.googleMapsUrl) && (
            <div className={DETAIL_ACTIONS}>
              {phone && <a href={tel(phone)} data-track="call" className={`${BTN_ACCENT} max-md:border max-md:border-accent`}><PhoneIcon size={18} />{t.call}</a>}
              {promo.googleMapsUrl && <a href={promo.googleMapsUrl} data-track="directions" rel="noopener" className={BTN_WAY}><NavIcon size={18} />{t.directions}</a>}
            </div>
          )}

          {promo.tags.length > 0 && <p className="text-muted">{promo.tags.join(", ")}</p>}
        </DetailLayout>
      </Container>

      {related.length > 0 && (
        <Section title={mk ? "Други промоции" : "More deals"} href={`/${lang}/promocii`} linkLabel={t.seeAll} className="[&:not(:has(li))]:hidden">
          <TileGrid count={related.length} oneRow>{related.map((p) => <WhileValid key={p.id} until={p.validUntil}><li><PromoTile promo={p} lang={lang} /></li></WhileValid>)}</TileGrid>
        </Section>
      )}

      <WhileValid {...life}>
        <AppStrip title={t.save} body={mk ? "Зачувај ја промоцијата и покажи ја кога плаќаш." : "Save the deal and show it when you pay."} />
      </WhileValid>
    </main>
  );
}
