/**
 * schema.org JSON-LD builders. Every builder omits a property rather than
 * inventing one: Google penalizes invalid or made-up structured data, it
 * doesn't just ignore it.
 */
import type { Locale } from "./i18n";
import type { BlogDetail, EventDetail, ListingCard, ListingDetail, PromotionDetail } from "./content";
import { openingHoursSpecification } from "./hours";
import { imageUrl, pageUrl } from "./seo";
import { CITY, CONTACT_EMAIL, CONTACT_PHONE, FACEBOOK_URL, INSTAGRAM_URL, SITE_NAME, SITE_URL, APP_STORE_URL, PLAY_STORE_URL } from "./site";
import { otherName } from "./place-names";

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

const url = pageUrl;

function address(street: string, lang: Locale) {
  return {
    "@type": "PostalAddress",
    streetAddress: street || undefined,
    addressLocality: CITY.name[lang],
    postalCode: CITY.postalCode,
    addressRegion: CITY.region[lang],
    addressCountry: CITY.country,
  };
}

/** Category slug → the most specific LocalBusiness subtype. */
const BUSINESS_TYPE: Record<string, string> = {
  food: "Restaurant",
  "cafe-bar": "CafeOrCoffeeShop",
  "sleep-rest": "LodgingBusiness",
  "petrol-station": "GasStation",
  barbershop: "HairSalon",
  "beauty-care": "BeautySalon",
  fitness: "ExerciseGym",
  bookstore: "BookStore",
  education: "EducationalOrganization",
  "auto-services": "AutoRepair",
  "shopping-mall": "ShoppingCenter",
  "dental-clinic": "Dentist",
  "photography-videography": "ProfessionalService",
};

export function businessType(categorySlug: string | undefined | null): string {
  return (categorySlug && BUSINESS_TYPE[categorySlug]) || "LocalBusiness";
}

const FOOD_TYPES = new Set(["Restaurant", "CafeOrCoffeeShop"]);

export function organizationJsonLd(lang: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    email: CONTACT_EMAIL,
    telephone: CONTACT_PHONE,
    address: address("", lang),
    areaServed: { "@type": "City", name: CITY.name[lang] },
    sameAs: [INSTAGRAM_URL, FACEBOOK_URL, APP_STORE_URL, PLAY_STORE_URL],
  };
}

export function websiteJsonLd(lang: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    alternateName: lang === "mk" ? "ГоГевгелија" : "Go Gevgelija",
    url: SITE_URL,
    inLanguage: lang,
    publisher: { "@id": ORG_ID },
  };
}

export function mobileAppJsonLd(lang: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    name: SITE_NAME,
    operatingSystem: "iOS, Android",
    applicationCategory: "TravelApplication",
    inLanguage: ["en", "mk"],
    offers: { "@type": "Offer", price: "0", priceCurrency: "MKD" },
    downloadUrl: [APP_STORE_URL, PLAY_STORE_URL],
    publisher: { "@id": ORG_ID },
    description: {
      mk: "Локален водич за Гевгелија: места, настани, промоции и туризам.",
      en: "Local guide to Gevgelija: places, events, promotions and tourism.",
      el: "Τοπικός οδηγός για τη Γευγελή: μέρη, εκδηλώσεις, προσφορές και τουρισμός.",
    }[lang],
  };
}

export interface Crumb {
  name: string;
  path: string; // locale-relative, "" for home
}

export function breadcrumbJsonLd(lang: Locale, crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: url(lang, c.path) })),
  };
}

// "1.200", "1 200" and "1.200,50" are thousands; "2,50" is a decimal.
const AMOUNT = /^(?:([1-9]\d{0,2}(?:[.,\s]\d{3})+)(?:[.,](\d{1,2}))?|(\d+)(?:[.,](\d{1,2}))?)(?![\d.,]*\d)/;
const DENAR = /^(?:денари|денар|ден|мкд|mkd|denari|den)(?![a-zа-ш])\.?/i;
const EURO = /^(?:€|(?:eur|euro|евра|евро)(?![a-zа-ш])\.?)/i;

/**
 * The amount and currency of a price typed as free text. No currency means denars, as on the menus.
 * null for anything that is not one clear price ("1+1", "120-150", another currency).
 */
export function priceValue(text: string): { price: number; priceCurrency: "MKD" | "EUR" } | null {
  let rest = text.trim();
  const euroFirst = rest.startsWith("€");
  if (euroFirst) rest = rest.slice(1).trim();
  const m = rest.match(AMOUNT);
  if (!m) return null;
  const price = Number(`${(m[1] ?? m[3]).replace(/\D/g, "")}.${m[2] ?? m[4] ?? "0"}`);
  rest = rest.slice(m[0].length).trim();
  if (euroFirst) return rest ? null : { price, priceCurrency: "EUR" };
  if (!rest) return { price, priceCurrency: "MKD" };
  const denar = rest.match(DENAR);
  const currency = denar ?? rest.match(EURO);
  // words after the currency are fine ("120 ден / парче"); another number or sign is not one price
  if (!currency || /[\d+%€$]/.test(rest.slice(currency[0].length))) return null;
  return { price, priceCurrency: denar ? "MKD" : "EUR" };
}

export function listingJsonLd(listing: ListingDetail, lang: Locale) {
  const type = businessType(listing.category?.slug);
  const pageUrl = url(lang, `/mesta/${listing.slug}`);
  const images = listing.images.map(imageUrl).filter((v): v is string => Boolean(v));
  const menu =
    FOOD_TYPES.has(type) && listing.menu.length > 0
      ? {
          "@type": "Menu",
          inLanguage: lang,
          hasMenuSection: listing.menu.map((s) => ({
            "@type": "MenuSection",
            name: s.heading || undefined,
            hasMenuItem: s.items.map((i) => {
              const p = priceValue(i.price);
              return {
                "@type": "MenuItem",
                name: i.name,
                description: i.description || undefined,
                offers: p ? { "@type": "Offer", ...p } : undefined,
              };
            }),
          })),
        }
      : undefined;
  const services =
    !FOOD_TYPES.has(type) && listing.menu.length > 0
      ? {
          "@type": "OfferCatalog",
          name: listing.menuLabel || undefined,
          itemListElement: listing.menu.flatMap((s) =>
            s.items.map((i) => {
              const p = priceValue(i.price);
              return {
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: i.name, category: s.heading || undefined },
                ...p,
              };
            }),
          ),
        }
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${pageUrl}#place`,
    name: listing.title,
    alternateName: otherName(listing) ?? undefined,
    description: listing.description || undefined,
    url: pageUrl,
    image: images.length ? images : undefined,
    telephone: listing.phoneNumber ?? undefined,
    address: address(listing.address, lang),
    hasMap: listing.googleMapsUrl ?? undefined,
    openingHoursSpecification: openingHoursSpecification(listing.hours),
    hasMenu: menu,
    hasOfferCatalog: services,
    amenityFeature: listing.amenities.length
      ? listing.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true }))
      : undefined,
    keywords: listing.tags.length ? listing.tags.join(", ") : undefined,
    sameAs: [listing.facebookUrl, listing.instagramUrl, listing.websiteUrl].filter((v): v is string => Boolean(v)),
    containedInPlace: { "@type": "City", name: CITY.name[lang] },
  };
}

export function itemListJsonLd(lang: Locale, name: string, items: ListingCard[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((l, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: url(lang, `/mesta/${l.slug}`),
      name: l.title,
    })),
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  if (faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

function freeEntry(price: string): boolean {
  return /^(free|бесплатно|бесплатен|слободен влез|0)$/i.test(price.trim());
}

export function eventJsonLd(event: EventDetail, lang: Locale) {
  if (!event.date) return null; // no valid Event markup without a real date
  const venue = event.venues[0];
  const images = event.images.map(imageUrl).filter((v): v is string => Boolean(v));
  const price = event.entryPrice ? (freeEntry(event.entryPrice) ? { price: 0, priceCurrency: "MKD" } : priceValue(event.entryPrice)) : null;
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description || undefined,
    startDate: event.date.iso,
    endDate: event.date.endIso,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: venue?.title || event.location || CITY.name[lang],
      url: venue ? url(lang, `/mesta/${venue.slug}`) : undefined,
      address: address(venue?.address || event.location, lang),
    },
    image: images.length ? images : undefined,
    url: url(lang, `/nastani/${event.slug}`),
    organizer: venue
      ? { "@type": "Organization", name: venue.title, url: url(lang, `/mesta/${venue.slug}`) }
      : { "@id": ORG_ID },
    offers:
      price
        ? {
            "@type": "Offer",
            ...price,
            availability: "https://schema.org/InStock",
            url: url(lang, `/nastani/${event.slug}`),
          }
        : undefined,
    isAccessibleForFree: price?.price === 0 ? true : undefined,
  };
}

export function promotionJsonLd(promo: PromotionDetail, lang: Locale) {
  const seller = promo.listings[0];
  const images = promo.images.map(imageUrl).filter((v): v is string => Boolean(v));
  return {
    "@context": "https://schema.org",
    "@type": "Offer",
    name: promo.title,
    description: promo.description || undefined,
    image: images.length ? images : undefined,
    url: url(lang, `/promocii/${promo.slug}`),
    validThrough: promo.validUntil ?? undefined,
    availability: promo.expired ? "https://schema.org/Discontinued" : "https://schema.org/InStock",
    seller: seller
      ? { "@type": businessType(seller.category?.slug), name: seller.title, url: url(lang, `/mesta/${seller.slug}`) }
      : undefined,
    areaServed: { "@type": "City", name: CITY.name[lang] },
  };
}

export function articleJsonLd(post: BlogDetail, lang: Locale) {
  const images = post.images.map(imageUrl).filter((v): v is string => Boolean(v));
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.subtitle || undefined,
    image: images.length ? images : undefined,
    author: { "@type": "Organization", name: post.author || SITE_NAME, url: SITE_URL },
    publisher: { "@id": ORG_ID },
    datePublished: post.createdAt,
    dateModified: post.updatedAt ?? post.createdAt,
    inLanguage: lang,
    mainEntityOfPage: url(lang, `/blog/${post.slug}`),
    about: post.listings.map((l) => ({ "@type": businessType(l.category?.slug), name: l.title, url: url(lang, `/mesta/${l.slug}`) })),
  };
}
