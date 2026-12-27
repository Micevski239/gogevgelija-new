import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isFullLocale } from "@/lib/i18n";
import { getAllListings } from "@/lib/content";
import { openNow, skopjeNow } from "@/lib/hours";
import { pageMetadata } from "@/lib/seo";
import { itemListJsonLd } from "@/lib/schema";
import { ui } from "@/lib/ui";
import { Breadcrumbs } from "@/components/blocks";
import { PartnerStrip } from "@/components/page-ui";
import JsonLd from "@/components/json-ld";
import { OpenNow } from "@/components/open-now";

// The browser decides what is open (components/open-now.tsx); this only keeps the places and their hours fresh.
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isFullLocale(lang)) return {};
  const mk = lang === "mk";
  return pageMetadata({
    lang,
    path: "/otvoreno-sega",
    title: mk ? "Што е отворено сега во Гевгелија" : "What's open now in Gevgelija",
    description: mk
      ? "Ресторани, кафулиња, продавници и услуги во Гевгелија што се отворени во моментов, со време до кога работат. Се освежува на секои 5 минути."
      : "Restaurants, cafés, shops and services in Gevgelija that are open right now, with closing times. Refreshed every 5 minutes.",
  });
}

export default async function OpenNowPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isFullLocale(lang)) notFound();
  const mk = lang === "mk";
  const builtAt = new Date();
  const listings = (await getAllListings(lang)).filter((l) => l.open);
  const open = listings.filter((l) => openNow(l.open, skopjeNow(builtAt))?.open);

  return (
    <main className="flex flex-col gap-14 pb-4 md:gap-24">
      <JsonLd data={itemListJsonLd(lang, mk ? "Отворено сега во Гевгелија" : "Open now in Gevgelija", open)} />
      <OpenNow
        listings={listings}
        builtAt={builtAt}
        lang={lang}
        breadcrumbs={<Breadcrumbs lang={lang} crumbs={[{ name: ui(lang).nav.openNow, path: "/otvoreno-sega" }]} />}
      />
      <PartnerStrip lang={lang} />
    </main>
  );
}
