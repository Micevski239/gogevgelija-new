import type { Metadata } from "next";
import { locales, type Locale } from "./i18n";
import { pageLocales } from "./greek-pages";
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

/** hreflang map for a page: every language it exists in (Greek only where it is published), then x-default (the English version). */
export function languageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const l of pageLocales(path, locales)) languages[l] = pageUrl(l, path);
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

const OG_LOCALE: Record<Locale, string> = { en: "en_US", mk: "mk_MK", el: "el_GR" };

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
      alternateLocale: pageLocales(path, locales).filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
      images,
    },
    twitter: { card: "summary_large_image", title, description: clip(description, 200), images: [image] },
  };
}

/**
 * Until 27.12.2026 the breadcrumb markup held each crumb's path with its position glued on ("/mesta/daily-coffee-house3"),
 * and crawlers followed those as addresses. For an address that was not found, this is the one it most likely stands for:
 * the same without the last digit. The caller redirects only when that one exists, because real slugs can end in a digit.
 */
export function withoutGluedDigit(slug: string): string | null {
  return /.\d$/.test(slug) ? slug.slice(0, -1) : null;
}

/** First-level pages that were crawled with the position glued on ("/vodic1"). */
const GLUED_TOP = /^(mesta|nastani|promocii|blog|vodic|otvoreno-sega|partneri)1$/;

/** The real first-level path for "/vodic1"-style addresses, or null. */
export function gluedTopPage(segment: string): string | null {
  return GLUED_TOP.test(segment) ? `/${segment.slice(0, -1)}` : null;
}

/**
 * Times that say nothing about a page: a database job writes the same `updated_at` on every place at once, several
 * times a day. A time shared by most rows of a table is such a stamp and must not go out as a page's last change.
 * A few rows edited together (three guides written in one go) keep their time.
 */
export function bulkStamps(rows: { updated_at?: string | null }[]): Set<string> {
  const seen = new Map<string, number>();
  for (const r of rows) if (r.updated_at) seen.set(r.updated_at, (seen.get(r.updated_at) ?? 0) + 1);
  return new Set([...seen].filter(([, n]) => n >= 3 && n > rows.length / 2).map(([t]) => t));
}

/** The sitemap is split by kind of page, so Search Console shows which kind is not being read. */
export const SITEMAP_SECTIONS = ["pages", "places", "events", "deals", "guides"] as const;
export type SitemapSection = (typeof SITEMAP_SECTIONS)[number];

export function sitemapSectionUrl(section: SitemapSection): string {
  return `${SITE_URL}/sitemaps/sitemap/${section}.xml`;
}

/**
 * The same list, begun at another item and wrapped round. "More like this" rows used to show the first few of a list on
 * every page, so a handful of pages got all the links and the rest none; begun at a different item on each page, the
 * links are spread evenly.
 */
export function rotated<T>(list: T[], start: number): T[] {
  if (list.length === 0) return [];
  const at = ((start % list.length) + list.length) % list.length;
  return [...list.slice(at), ...list.slice(0, at)];
}
