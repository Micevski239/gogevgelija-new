import type { Metadata } from "next";
import { locales, type Locale } from "./i18n";
import { SITE_NAME, SITE_URL } from "./site";

export function imageUrl(key: string | null | undefined): string | undefined {
  if (!key) return undefined;
  if (/^https?:\/\//.test(key)) return key; // already a full URL (transition data)
  const base = (process.env.NEXT_PUBLIC_MEDIA_URL ?? "").replace(/\/$/, "");
  return `${base}/${key.replace(/^\//, "")}`;
}

/**
 * Safely serialize a JSON-LD object for embedding in a <script> tag.
 * JSON.stringify does not escape `</script>`, `<!--`, or other sequences
 * that could break out of the script context if a field (title,
 * description, address, etc.) ever contained them — this closes that gap.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

/** Absolute URL of a page in one locale; `path` is locale-relative ("" for home). */
export function pageUrl(lang: Locale, path: string): string {
  return `${SITE_URL}/${lang}${path}`;
}

/** hreflang map for a page: every locale, then x-default (the English version). */
export function languageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = pageUrl(l, path);
  languages["x-default"] = pageUrl("en", path);
  return languages;
}

export function alternateLocales(lang: Locale, path: string): Metadata["alternates"] {
  return { canonical: pageUrl(lang, path), languages: languageAlternates(path) };
}

/** Trim to a meta-description length on a word boundary. */
export function clip(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).replace(/[,.;:\s]+$/, "")}…`;
}

const OG_LOCALE: Record<Locale, string> = { en: "en_US", mk: "mk_MK" };

export function pageMetadata(opts: {
  lang: Locale;
  path: string;
  title: string;
  description: string;
  image?: string | null;
  type?: "website" | "article";
  noindex?: boolean;
  absoluteTitle?: boolean;
}): Metadata {
  const { lang, path, title, description, type = "website", noindex, absoluteTitle } = opts;
  // Pages without their own picture share the site's hero image.
  const image = opts.image || "/hero.webp";
  const images = [{ url: image, alt: title }];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: clip(description),
    alternates: alternateLocales(lang, path),
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type,
      siteName: SITE_NAME,
      title,
      description: clip(description, 200),
      url: pageUrl(lang, path),
      locale: OG_LOCALE[lang],
      alternateLocale: locales.filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
      images,
    },
    twitter: { card: "summary_large_image", title, description: clip(description, 200), images: [image] },
  };
}
