import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";
import { notFound } from "next/navigation";
import Script from "next/script";
import "../globals.css";
import SiteHeader from "@/components/site-header";
import Image from "next/image";
import SiteFooter from "@/components/site-footer";
import MobileTabbar from "@/components/mobile-tabbar";
import SmoothScroll from "@/components/smooth-scroll";
import JsonLd from "@/components/json-ld";
import { isLocale, locales, type Locale } from "@/lib/i18n";
import { getListingCategories } from "@/lib/content";
import { organizationJsonLd, websiteJsonLd } from "@/lib/schema";
import { IOS_APP_ID, SITE_NAME, SITE_URL } from "@/lib/site";
import { TrackVisits } from "@/components/track";

export const revalidate = 86400;

/** One typeface for all three languages: it has Latin, Cyrillic and Greek, so names of places look the same everywhere. */
const roboto = Roboto({
  variable: "--font-roboto",
  weight: ["400", "500", "700"],
  subsets: ["latin", "cyrillic", "greek"],
  display: "swap",
});

const DESCRIPTION: Record<Locale, string> = {
  mk: "Локален водич за Гевгелија: ресторани, кафулиња, сместување, настани и попусти, со работно време и насоки. Бесплатна апликација за iOS и Android.",
  en: "Local guide to Gevgelija, North Macedonia: restaurants, cafés, places to stay, events and deals, with opening hours and directions. Free app for iOS and Android.",
  el: "Τοπικός οδηγός για τη Γευγελή στη Βόρεια Μακεδονία: εστιατόρια, καφέ, διαμονή και καταστήματα, με ωράρια και οδηγίες διαδρομής. Δωρεάν εφαρμογή για iOS και Android.",
};

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: { mk: "GoGevgelija: водич за Гевгелија", en: "GoGevgelija: your guide to Gevgelija", el: "GoGevgelija: οδηγός για τη Γευγελή" }[lang],
      template: `%s | ${SITE_NAME}`,
    },
    description: DESCRIPTION[lang],
    applicationName: SITE_NAME,
    formatDetection: { telephone: false },
    itunes: { appId: IOS_APP_ID },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#b91c1c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const categories = await getListingCategories(lang);

  return (
    <html lang={lang} className={roboto.variable} suppressHydrationWarning>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        {/* Marks JS as available before first paint, so scroll-reveal hiding never applies without it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');try{if(!sessionStorage.getItem('gg-splash')){sessionStorage.setItem('gg-splash','1');document.documentElement.classList.add('splash-on')}}catch(e){}" }} />
        {/* Opening splash: the logo zooms in, then the page zooms through it. Once per visit, CSS only, skipped for reduced motion. */}
        <div aria-hidden="true" className="splash">
          <span className="splash-mark">
            <Image src="/logo.png" alt="" width={277} height={240} priority className="h-28 w-auto md:h-36" />
            <span className="splash-name">GoGevgelija</span>
          </span>
        </div>
        <SmoothScroll />
        <TrackVisits lang={lang} />
        <JsonLd data={[organizationJsonLd(lang), websiteJsonLd(lang)]} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-white">
          {{ mk: "Прескокни до содржината", en: "Skip to content", el: "Μετάβαση στο περιεχόμενο" }[lang]}
        </a>
        <SiteHeader lang={lang} categories={categories.map(({ id, slug, name, listingCount }) => ({ id, slug, name, listingCount }))} />
        <div id="main">{children}</div>
        <SiteFooter lang={lang} categories={categories} />
        <MobileTabbar lang={lang} />
        {/* Cookie-free analytics, off unless the domain is configured. */}
        {process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN && (
          <Script defer data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN} src="https://plausible.io/js/script.outbound-links.js" strategy="afterInteractive" />
        )}
      </body>
    </html>
  );
}
