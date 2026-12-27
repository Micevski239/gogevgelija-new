import type { ListingDetail } from "./content";
import type { FullLocale, Locale } from "./i18n";

/**
 * Places that try the new search title since 28.12.2026: the name in Latin and in Cyrillic, then only what the page
 * really has (phone, hours, menu). People search these names almost only in Latin, while the Macedonian page had them
 * only in Cyrillic. Compare clicks in Search Console after four weeks, then widen to all places or take it back.
 */
const TRIAL = new Set([
  "gevgelija-mall",
  "bacardi-pizza-restaurant",
  "restaurant-velvicia",
  "pizza-capri",
  "dr-hilda-koleva-dental-polyclinic",
]);

type Place = Pick<ListingDetail, "slug" | "title" | "altTitle" | "address" | "description" | "phoneNumber" | "hours" | "menu" | "googleMapsUrl">;

/** The place's name in the other script, when the place is in the trial and has one. */
export function otherName(place: Pick<ListingDetail, "slug" | "altTitle">): string | null {
  return TRIAL.has(place.slug) ? place.altTitle : null;
}

const WORDS = {
  mk: { menu: "мени", phone: "телефон", hours: "работно време", location: "локација", and: " и ", city: "Гевгелија", in: "во Гевгелија" },
  en: { menu: "menu", phone: "phone", hours: "opening hours", location: "location", and: " and ", city: "Gevgelija", in: "in Gevgelija" },
};

/** What the page really shows, at most three, in the order people search for them. */
function facts(place: Place, lang: FullLocale): string {
  const w = WORDS[lang];
  const list = [place.menu.length > 0 && w.menu, place.phoneNumber && w.phone, place.hours && w.hours].filter(Boolean) as string[];
  if (list.length < 2 && (place.address || place.googleMapsUrl)) list.push(w.location);
  return list.length === 2 ? list.join(w.and) : list.join(", ");
}

const namesCity = (name: string) => /gevgelija|гевгелија/i.test(name);

/**
 * Title and description for search results of a place in the trial, or null for every other place.
 * Macedonian: "Pizza Capri Гевгелија (Пица Капри): телефон и работно време". A search result shows about 60 characters,
 * so when the whole title is longer the Cyrillic name is left out of it: it stays in the description and is the page's heading.
 */
export function trialMeta(place: Place, lang: Locale, factsSentence: string): { title: string; description: string } | null {
  // The trial compares the Latin and the Cyrillic name; a Greek page has only the Latin one.
  if (lang === "el" || !TRIAL.has(place.slug)) return null;
  const w = WORDS[lang];
  const latin = lang === "mk" ? place.altTitle : place.title;
  if (!latin) return null;
  const withCity = namesCity(latin) ? latin : `${latin} ${w.city}`;
  const what = facts(place, lang);
  const full = (head: string) => (what ? `${head}: ${what}` : head);
  const both = full(lang === "mk" ? `${withCity} (${place.title})` : withCity);
  const names = lang === "mk" ? `${latin} (${place.title})` : place.title;
  const where = place.address ? `, ${place.address}` : namesCity(names) ? "" : ` ${w.in}`;
  return {
    title: both.length <= 60 ? both : full(withCity),
    description: `${names}${where}. ${factsSentence}${place.description ? ` ${place.description}` : ""}`,
  };
}
