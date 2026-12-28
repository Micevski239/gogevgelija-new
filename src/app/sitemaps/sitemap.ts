import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";
import { locales } from "@/lib/i18n";
import { pageLocales } from "@/lib/greek-pages";
import { NEW_YEAR_PATH } from "@/lib/new-year";
import { VALENTINE_PATH } from "@/lib/valentines";
import { SITEMAP_SECTIONS, bulkStamps, imageUrl, languageAlternates, pageUrl } from "@/lib/seo";

export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];
type Dated = { updated_at?: string | null };

/** One file per kind of page, at /sitemaps/sitemap/<kind>.xml. The list of them is /sitemap.xml. */
export async function generateSitemaps() {
  return SITEMAP_SECTIONS.map((id) => ({ id }));
}

/** One entry per language the page exists in, each listing every language version (hreflang) and its images. */
function localized(path: string, opts: Omit<Entry, "url" | "alternates">): Entry[] {
  const languages = languageAlternates(path);
  return pageLocales(path, locales).map((l) => ({ url: pageUrl(l, path), alternates: { languages }, ...opts }));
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

/**
 * Reads a table's rows and gives each its real last change: a time written on many rows at once by a database job
 * is left out, because a wrong date teaches the search engine to ignore the field.
 */
async function rows<T extends Dated>(query: PromiseLike<{ data: unknown }>): Promise<{ list: T[]; changed: (r: Dated) => string | undefined; latest: string | undefined }> {
  const list = ((await query).data ?? []) as T[];
  const bulk = bulkStamps(list);
  const changed = (r: Dated) => (r.updated_at && !bulk.has(r.updated_at) ? r.updated_at : undefined);
  const latest = list.reduce<string | undefined>((m, r) => { const t = changed(r); return t && (!m || t > m) ? t : m; }, undefined);
  return { list, changed, latest };
}

const newest = (...times: (string | undefined)[]) => times.reduce<string | undefined>((m, t) => (t && (!m || t > m) ? t : m), undefined);

type Listing = Dated & { slug: string | null; category_id: number | null } & Record<string, unknown>;
type Item = Dated & { slug: string | null } & Record<string, unknown>;

const listings = () => rows<Listing>(supabase.from("listings").select(`slug, updated_at, category_id, ${IMG}`).eq("is_active", true));
const events = () => rows<Item>(supabase.from("events").select(`slug, updated_at, ${IMG}`).eq("is_active", true));
const deals = () => rows<Item & { valid_until: string | null }>(supabase.from("promotions").select(`slug, updated_at, valid_until, ${IMG}`).eq("is_active", true));
const guides = () => rows<Item>(supabase.from("blogs").select(`slug, updated_at, ${IMG}`).eq("is_active", true).eq("published", true));

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = await props.id;

  if (id === "places") {
    const { list, changed } = await listings();
    return list.flatMap((l) => (l.slug ? localized(`/mesta/${l.slug}`, { lastModified: changed(l), changeFrequency: "weekly", priority: 0.8, images: images(l) }) : []));
  }

  if (id === "events") {
    const { list, changed } = await events();
    return list.flatMap((e) => (e.slug ? localized(`/nastani/${e.slug}`, { lastModified: changed(e), changeFrequency: "weekly", priority: 0.6, images: images(e) }) : []));
  }

  if (id === "deals") {
    // Expired deals are noindex, so they stay out of the sitemap.
    const today = new Date().toISOString().slice(0, 10);
    const { list, changed } = await deals();
    return list.flatMap((p) => (p.slug && (!p.valid_until || p.valid_until >= today) ? localized(`/promocii/${p.slug}`, { lastModified: changed(p), changeFrequency: "weekly", priority: 0.5, images: images(p) }) : []));
  }

  if (id === "guides") {
    const { list, changed } = await guides();
    return list.flatMap((b) => (b.slug ? localized(`/blog/${b.slug}`, { lastModified: changed(b), changeFrequency: "monthly", priority: 0.7, images: images(b) }) : []));
  }

  if (id !== "pages") return [];

  // First-level pages and categories, each dated by the newest real change of what it lists.
  const [places, ev, pr, bl, categories] = await Promise.all([
    listings(), events(), deals(), guides(),
    rows<Dated & { id: number; slug: string | null; applies_to: string | null }>(supabase.from("categories").select("id, slug, updated_at, applies_to").eq("is_active", true)),
  ]);
  const entries: MetadataRoute.Sitemap = [
    ...localized("", { lastModified: newest(places.latest, ev.latest, pr.latest), changeFrequency: "daily", priority: 1 }),
    ...localized("/mesta", { lastModified: places.latest, changeFrequency: "daily", priority: 0.9 }),
    ...localized("/otvoreno-sega", { changeFrequency: "hourly", priority: 0.8 }),
    ...localized("/nastani", { lastModified: ev.latest, changeFrequency: "daily", priority: 0.8 }),
    ...localized(NEW_YEAR_PATH, { lastModified: ev.latest, changeFrequency: "weekly", priority: 0.7 }),
    ...localized(VALENTINE_PATH, { lastModified: ev.latest, changeFrequency: "weekly", priority: 0.7 }),
    ...localized("/promocii", { lastModified: pr.latest, changeFrequency: "daily", priority: 0.7 }),
    ...localized("/vodic", { lastModified: bl.latest, changeFrequency: "weekly", priority: 0.8 }),
    ...localized("/blog", { lastModified: bl.latest, changeFrequency: "weekly", priority: 0.7 }),
    ...localized("/partneri", { changeFrequency: "monthly", priority: 0.6 }),
  ];
  // Only categories with places get a page (an empty one redirects), dated by their newest place.
  for (const c of categories.list) {
    if (!c.slug || c.applies_to === "event") continue;
    const inCat = places.list.filter((l) => l.category_id === c.id);
    if (inCat.length === 0) continue;
    entries.push(...localized(`/kategorija/${c.slug}`, { lastModified: newest(categories.changed(c), ...inCat.map(places.changed)), changeFrequency: "weekly", priority: 0.9 }));
  }
  return entries;
}
