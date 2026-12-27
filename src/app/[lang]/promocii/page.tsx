import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isFullLocale } from "@/lib/i18n";
import { getAllPromotions } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { Breadcrumbs, Container, SectionHeading } from "@/components/blocks";
import { AppStrip, EmptyState, OVER, PageHero } from "@/components/page-ui";
import { PromoTile, TileGrid } from "@/components/tiles";
import { WhileValid } from "@/components/live-status";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isFullLocale(lang)) return {};
  const active = (await getAllPromotions(lang)).filter((p) => !p.expired);
  const mk = lang === "mk";
  return pageMetadata({
    lang,
    path: "/promocii",
    title: mk ? "Попусти и промоции во Гевгелија" : "Deals and discounts in Gevgelija",
    description: mk
      ? `${active.length} активни попусти во Гевгелија: ресторани, кафулиња, продавници и услуги, со код за попуст и рок на важење.`
      : `${active.length} active deals in Gevgelija: restaurants, cafés, shops and services, with discount codes and expiry dates.`,
  });
}

export default async function PromotionsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isFullLocale(lang)) notFound();
  const t = ui(lang);
  const mk = lang === "mk";
  const promos = await getAllPromotions(lang);
  const active = promos.filter((p) => !p.expired);
  const expired = promos.filter((p) => p.expired).slice(0, 12);

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <Container className="flex flex-col gap-5 md:pt-6">
        <Breadcrumbs lang={lang} crumbs={[{ name: t.nav.promotions, path: "/promocii" }]} />
        <PageHero
          src="/city/dzadev.webp"
          position="50% 32%"
          title={mk ? "Попусти и промоции во Гевгелија" : "Deals in Gevgelija"}
          lead={mk ? "Понуди од рестораните, кафулињата и продавниците во градот." : "Offers from the restaurants, cafés and shops in town."}
          leadClass={active.length === 0 ? "max-xl:hidden" : ""}
        />
      </Container>

      <Container as="section">
        <h2 className="sr-only">{t.activePromos}</h2>
        {active.length > 0 ? (
          <TileGrid count={active.length}>{active.map((p) => <WhileValid key={p.id} until={p.validUntil}><li><PromoTile promo={p} lang={lang} /></li></WhileValid>)}</TileGrid>
        ) : (
          <EmptyState
            text={mk ? "Во моментов нема активни промоции. Погледни што има во градот." : "No active deals right now. See what's on in town."}
            href={`/${lang}/nastani`}
            linkLabel={mk ? "Настани во Гевгелија" : "Events in Gevgelija"}
          />
        )}
      </Container>

      {expired.length > 0 && (
        <Container as="section" className="flex flex-col gap-5 md:gap-10">
          <SectionHeading title={t.expiredPromos} subtitle={mk ? "Овие повеќе не важат." : "These no longer apply."} />
          <TileGrid count={expired.length} phone="row">{expired.map((p) => <li key={p.id} className={OVER}><PromoTile promo={p} lang={lang} /></li>)}</TileGrid>
        </Container>
      )}

      <div className={active.length === 0 ? "max-xl:hidden" : "contents"}><AppStrip
        title={mk ? "Имај ги попустите при рака" : "Keep the deals at hand"}
        body={mk ? "Зачувај ги во апликацијата и покажи ги кога плаќаш." : "Save them in the app and show them when you pay."}
      /></div>
    </main>
  );
}
