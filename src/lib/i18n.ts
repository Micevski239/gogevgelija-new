export const locales = ["mk", "en", "el"] as const;
export type Locale = (typeof locales)[number];

/**
 * The languages every page exists in. Greek has only the pages listed in greek-pages.ts: a page without a real
 * translation is not published, and its address under /el leads to the English page.
 */
export type FullLocale = Exclude<Locale, "el">;

export const defaultLocale: FullLocale = "en";

/** The cookie that remembers the visitor's language. maxAge is one year in seconds (60 * 60 * 24 * 365). */
export const LOCALE_COOKIE = { name: "NEXT_LOCALE", maxAge: 31536000 } as const;

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** For the pages that have no Greek version: they answer only in Macedonian and English. */
export function isFullLocale(value: string): value is FullLocale {
  return value === "mk" || value === "en";
}

/** The language of a text that has no Greek version: English. */
export function full(lang: Locale): FullLocale {
  return lang === "el" ? "en" : lang;
}
