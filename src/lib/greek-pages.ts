/**
 * The pages that are published in Greek. Greek is not a third copy of the whole site: only these pages have a real
 * translation (the texts are in greek-content.ts). Everything else under /el leads to the same page in English, and
 * only these pages are named as the Greek version (hreflang, sitemap).
 * No database or server code here, so the header and the proxy can use it too.
 */
import type { Locale } from "./i18n";

export const GREEK_CATEGORIES = ["shopping-mall", "food", "cafe-bar", "dental-clinic", "petrol-station", "sleep-rest"] as const;

export const GREEK_PLACES = [
  "matstar-gevgelija", "gevgelija-mall", "saga-home",
  "pizza-capri", "restaurant-velvicia", "bacardi-pizza-restaurant", "sky-bar-restaurant", "golden-bakery",
  "vibe-bar", "coffee-shop-corner", "de-facto", "daily-coffee-house",
  "dr-hilda-koleva-dental-polyclinic",
  "gloryon-petrol",
  "vila-manuela-rent", "sky-hotel",
] as const;

/** In the order the Greek home page and guide list show them. */
export const GREEK_GUIDES = ["gevgelija-for-visitors-from-greece", "casinos-and-hotels-in-gevgelija", "food-and-drink-in-gevgelija"] as const;

const PATHS = new Set<string>([
  "",
  "/mesta",
  "/blog",
  ...GREEK_CATEGORIES.map((s) => `/kategorija/${s}`),
  ...GREEK_PLACES.map((s) => `/mesta/${s}`),
  ...GREEK_GUIDES.map((s) => `/blog/${s}`),
]);

/** True when the page at this locale-relative path ("" for home, "/mesta/pizza-capri") is published in Greek. */
export function hasGreek(path: string): boolean {
  return PATHS.has(path.replace(/\/+$/, ""));
}

/** The languages a page exists in. */
export function pageLocales(path: string, all: readonly Locale[]): Locale[] {
  return all.filter((l) => l !== "el" || hasGreek(path));
}

/**
 * The address of a link on a page in `lang`. A Greek page links to the Greek version where there is one and to the
 * English page otherwise, so no link on the site leads through a redirect. A `#part` or `?query` stays as it is.
 */
export function localPath(lang: Locale, path: string): string {
  if (lang !== "el") return `/${lang}${path}`;
  return `/${hasGreek(path.split(/[?#]/)[0]) ? "el" : "en"}${path}`;
}
