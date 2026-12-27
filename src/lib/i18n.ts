export const locales = ["mk", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/** The cookie that remembers the visitor's language. maxAge is one year in seconds (60 * 60 * 24 * 365). */
export const LOCALE_COOKIE = { name: "NEXT_LOCALE", maxAge: 31536000 } as const;

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
