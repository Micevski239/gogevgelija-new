import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";
import { locales } from "@/lib/i18n";
import { imageUrl, languageAlternates, pageUrl } from "@/lib/seo";

export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];

/** One entry per locale, each listing every language version (hreflang) and its images. */
function localized(path: string, opts: Omit<Entry, "url" | "alternates">): Entry[] {
  const languages = languageAlternates(path);
  return locales.map((l) => ({ url: pageUrl(l, path), alternates: { languages }, ...opts }));
}

function images(row: Record<string, unknown>): string[] | undefined {
  const list = ["image", "image_1", "image_2", "image_3", "image_4", "image_5"]
    .map((k) => row[k])
    .filter((v): v is string => typeof v === "string" && v.length > 0)
    .map((k) => imageUrl(k)!)
    .filter(Boolean);
  return list.length ? list : undefined;
}

const IMG = "image, image_1, image_2, image_3, image_4, image_5";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const today = new Date().toISOString().slice(0, 10);
  const [listings, events, promotions, blogs, categories] = await Promise.all([
    supabase.from("listings").select(`slug, updated_at, category_id, ${IMG}`).eq("is_active", true),
    supabase.from("events").select(`slug, updated_at, ${IMG}`).eq("is_active", true),
    supabase.from("promotions").select(`slug, updated_at, valid_until, ${IMG}`).eq("is_active", true),
    supabase.from("blogs").select(`slug, updated_at, ${IMG}`).eq("is_active", true).eq("published", true),
    supabase.from("categories").select("id, slug, updated_at, applies_to").eq("is_active", true),
  ]);

  const latest = (rows: { updated_at?: string | null }[]) =>
    rows.reduce<string | undefined>((m, r) => (r.updated_at && (!m || r.updated_at > m) ? r.updated_at : m), undefined);
  const listingRows = listings.data ?? [];

  const entries: MetadataRoute.Sitemap = [
    ...localized("", { lastModified: latest(listingRows), changeFrequency: "daily", priority: 1 }),
    ...localized("/mesta", { lastModified: latest(listingRows), changeFrequency: "daily", priority: 0.9 }),
    ...localized("/otvoreno-sega", { changeFrequency: "hourly", priority: 0.8 }),
    ...localized("/nastani", { lastModified: latest(events.data ?? []), changeFrequency: "daily", priority: 0.8 }),
    ...localized("/promocii", { lastModified: latest(promotions.data ?? []), changeFrequency: "daily", priority: 0.7 }),
    ...localized("/vodic", { lastModified: latest(blogs.data ?? []), changeFrequency: "weekly", priority: 0.8 }),
    ...localized("/blog", { lastModified: latest(blogs.data ?? []), changeFrequency: "weekly", priority: 0.7 }),
    ...localized("/partneri", { changeFrequency: "monthly", priority: 0.6 }),
  ];

  // Only categories with places get a page (empty ones 404), dated by their newest place.
  for (const c of categories.data ?? []) {
    if (!c.slug || c.applies_to === "event") continue;
    const inCat = listingRows.filter((l) => l.category_id === c.id);
    if (inCat.length === 0) continue;
    entries.push(...localized(`/kategorija/${c.slug}`, { lastModified: latest([...inCat, c]), changeFrequency: "weekly", priority: 0.9 }));
  }
  for (const l of listingRows) {
    if (l.slug) entries.push(...localized(`/mesta/${l.slug}`, { lastModified: l.updated_at ?? undefined, changeFrequency: "weekly", priority: 0.8, images: images(l) }));
  }
  for (const e of events.data ?? []) {
    if (e.slug) entries.push(...localized(`/nastani/${e.slug}`, { lastModified: e.updated_at ?? undefined, changeFrequency: "weekly", priority: 0.6, images: images(e) }));
  }
  // Expired deals are noindex, so they stay out of the sitemap.
  for (const p of promotions.data ?? []) {
    if (p.slug && (!p.valid_until || p.valid_until >= today)) {
      entries.push(...localized(`/promocii/${p.slug}`, { lastModified: p.updated_at ?? undefined, changeFrequency: "weekly", priority: 0.5, images: images(p) }));
    }
  }
  for (const b of blogs.data ?? []) {
    if (b.slug) entries.push(...localized(`/blog/${b.slug}`, { lastModified: b.updated_at ?? undefined, changeFrequency: "monthly", priority: 0.7, images: images(b) }));
  }

  return entries;
}
