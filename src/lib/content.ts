/**
 * Public content fetchers for the website — read-only, anon-key, RLS-gated
 * (RLS already restricts to is_active rows; the explicit .eq() filters below
 * are defense-in-depth / self-documentation, not strictly required by RLS).
 *
 * Localization happens here, not via the serialize_*_card RPCs: those take a
 * composite table-row type as their first argument, which isn't a natural
 * call shape from a plain PostgREST client call. Mirroring the same simple
 * logic in TypeScript (matching public.localize() exactly) is simpler and
 * avoids that mismatch entirely.
 */
import { supabase } from "./supabase";
import type { Locale } from "./i18n";
import { parseWorkingHours, type OpenRule, type WeekHours } from "./hours";
import { isExpired, isPast, parseEventDate, skopjeDateKey, tomorrowKey, type ParsedEventDate } from "./dates";
import { SITE_URL } from "./site";
import { fillerPlan } from "./fillers";
import { rotated } from "./seo";
import { GREEK_GUIDES } from "./greek-pages";
import { GREEK_AUTHOR, GREEK_CATEGORY_NAMES, GREEK_GUIDE_TEXTS, GREEK_MENU_HEADINGS, GREEK_MENU_ITEMS, GREEK_PLACE_TEXTS } from "./greek-content";

function pick(en: string | null | undefined, mk: string | null | undefined, lang: Locale): string {
  if (lang === "mk" && mk && mk.trim() !== "") return mk;
  return en ?? "";
}

/** A category's name; the Greek ones are in greek-content.ts. */
function categoryName(c: { slug?: string | null; name_en: string; name_mk: string }, lang: Locale): string {
  return (lang === "el" && c.slug && GREEK_CATEGORY_NAMES[c.slug]) || pick(c.name_en, c.name_mk, lang);
}

function pickArray<T>(en: T[] | null | undefined, mk: T[] | null | undefined, lang: Locale): T[] {
  if (lang === "mk" && Array.isArray(mk) && mk.length > 0) return mk;
  return Array.isArray(en) ? en : [];
}

// `amenities_en`/`amenities_mk` are stored as `{ icon, text }[]` (icon is a
// display hint the website doesn't render); flatten to plain label strings.
// Defensive against plain strings too, in case any row was ever written that way.
function pickAmenities(
  en: ({ icon?: string; text?: string } | string)[] | null | undefined,
  mk: ({ icon?: string; text?: string } | string)[] | null | undefined,
  lang: Locale,
): string[] {
  return pickArray(en, mk, lang)
    .map((item) => (typeof item === "string" ? item : (item?.text ?? "")))
    .filter((text) => text !== "");
}

function collectImages(row: Record<string, unknown>): string[] {
  return ["image", "image_1", "image_2", "image_3", "image_4", "image_5"]
    .map((k) => row[k])
    .filter((v): v is string => typeof v === "string" && v.length > 0);
}

// ---- types -------------------------------------------------------------------

export interface Category {
  id: number;
  slug: string;
  name: string;
  image: string | null;
  appliesTo: "listing" | "event" | "both";
}

export interface CategoryWithCount extends Category {
  /** Every place its page lists, also those that have it only as an extra category. */
  listingCount: number;
  /** Only the places that have it as their main category; these add up to the number of places. */
  ownCount: number;
  /** The category's own picture, or else one from a place in it (featured first). */
  cover: string | null;
}

export interface CategoryRef {
  id: number;
  slug: string;
  name: string;
}

export interface ListingCard {
  id: number;
  slug: string;
  title: string;
  address: string;
  image: string | null;
  thumbnailImage: string | null;
  blurhash: string | null;
  category: CategoryRef | null;
  tags: string[];
  featured: boolean;
  trending: boolean;
  hours: WeekHours | null;
  /** what decides open/closed (see openNow); null when the listing doesn't show a status */
  open: OpenRule | null;
  updatedAt: string | null;
}

export interface MenuItem {
  name: string;
  price: string;
  description: string;
}

export interface MenuSection {
  heading: string;
  items: MenuItem[];
}

export interface ListingDetail extends ListingCard {
  /** The name in the other language (Latin on the Macedonian page), when it is written differently. */
  altTitle: string | null;
  description: string;
  amenitiesTitle: string;
  amenities: string[];
  menuLabel: string;
  menu: MenuSection[];
  menuUrl: string | null;
  phoneNumber: string | null;
  facebookUrl: string | null;
  instagramUrl: string | null;
  websiteUrl: string | null;
  googleMapsUrl: string | null;
  images: string[];
}

export interface EventCard {
  id: number;
  slug: string;
  title: string;
  dateTime: string;
  date: ParsedEventDate | null;
  past: boolean;
  /** Runs for several days and began before today. */
  running: boolean;
  location: string;
  entryPrice: string;
  image: string | null;
  thumbnailImage: string | null;
  blurhash: string | null;
  joinCount: number;
  featured: boolean;
  updatedAt: string | null;
}

export interface EventDetail extends EventCard {
  description: string;
  ageLimit: string;
  expectations: { icon: string; text: string }[];
  phoneNumber: string | null;
  facebookUrl: string | null;
  instagramUrl: string | null;
  websiteUrl: string | null;
  googleMapsUrl: string | null;
  images: string[];
  venues: ListingCard[];
}

export interface PromotionCard {
  id: number;
  slug: string;
  title: string;
  /** Where the deal applies; "" when it isn't linked to a place. */
  place: string;
  tags: string[];
  image: string | null;
  thumbnailImage: string | null;
  blurhash: string | null;
  validUntil: string | null;
  expired: boolean;
  hasDiscountCode: boolean;
  discountCode: string | null;
  featured: boolean;
  updatedAt: string | null;
}

export interface PromotionDetail extends PromotionCard {
  description: string;
  address: string;
  phoneNumber: string | null;
  facebookUrl: string | null;
  instagramUrl: string | null;
  website: string | null;
  googleMapsUrl: string | null;
  images: string[];
  listings: ListingCard[];
}

export interface BlogCard {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  category: string;
  readTimeMinutes: number;
  image: string | null;
  thumbnailImage: string | null;
  blurhash: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface BlogSection {
  title: string;
  content: string;
}

export interface BlogDetail extends BlogCard {
  content: string;
  tags: string[];
  images: string[];
  sections: BlogSection[];
  ctaTitle: string;
  ctaSubtitle: string;
  ctaUrl: string | null;
  listings: ListingCard[];
}

// ---- categories --------------------------------------------------------

type CategoryRow = { id: number; slug: string | null; name_en: string; name_mk: string; image: string | null; applies_to: Category["appliesTo"] };

function toCategory(c: CategoryRow, lang: Locale): Category {
  return { id: c.id, slug: c.slug ?? String(c.id), name: categoryName(c, lang), image: c.image, appliesTo: c.applies_to };
}

export async function getCategories(lang: Locale): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name_en, name_mk, image, applies_to")
    .eq("is_active", true)
    .not("slug", "is", null)
    .order("order_index", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((c) => toCategory(c as CategoryRow, lang));
}

/** Listing categories that actually have places, with their counts, biggest first. */
export async function getListingCategories(lang: Locale): Promise<CategoryWithCount[]> {
  const [categories, rows, extra] = await Promise.all([
    getCategories(lang),
    supabase.from("listings").select("id, category_id, image, featured").eq("is_active", true).order("featured", { ascending: false }),
    supabase.from("listing_categories").select("listing_id, category_id"),
  ]);
  if (rows.error) throw rows.error;
  const own = new Map<number, number>();
  const places = new Map<number, Set<number>>();
  const covers = new Map<number, string>();
  const add = (category: number, listing: number) => places.set(category, (places.get(category) ?? new Set()).add(listing));
  for (const r of rows.data ?? []) {
    if (!r.category_id) continue;
    own.set(r.category_id, (own.get(r.category_id) ?? 0) + 1);
    add(r.category_id, r.id);
    if (r.image && !covers.has(r.category_id)) covers.set(r.category_id, r.image);
  }
  const active = new Set((rows.data ?? []).map((r) => r.id));
  for (const r of extra.data ?? []) if (active.has(r.listing_id)) add(r.category_id, r.listing_id);
  return categories
    .filter((c) => c.appliesTo !== "event" && (own.get(c.id) ?? 0) > 0)
    .map((c) => ({ ...c, listingCount: places.get(c.id)!.size, ownCount: own.get(c.id)!, cover: c.image ?? covers.get(c.id) ?? null }))
    .sort((a, b) => b.listingCount - a.listingCount || a.name.localeCompare(b.name));
}

export async function getCategoryBySlug(slug: string, lang: Locale): Promise<Category | null> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name_en, name_mk, image, applies_to")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  return data ? toCategory(data as CategoryRow, lang) : null;
}

// ---- listings ------------------------------------------------------------

const LISTING_CARD_COLUMNS =
  "id, slug, title_en, title_mk, address_en, address_mk, image, thumbnail_image, blurhash, category_id, tags_en, tags_mk, featured, trending, working_hours_en, show_open_status, manual_open_status, updated_at, category:categories!listings_category_id_fkey(id, slug, name_en, name_mk)";

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function listingOpen(row: Row, hours: WeekHours | null): OpenRule | null {
  if (!row.show_open_status) return null;
  if (row.manual_open_status === true || row.manual_open_status === false) {
    return { manual: row.manual_open_status, hours: null };
  }
  return hours ? { manual: null, hours } : null;
}

function toListingCard(l: Row, lang: Locale): ListingCard {
  const hours = parseWorkingHours(l.working_hours_en);
  const cat = Array.isArray(l.category) ? l.category[0] : l.category;
  return {
    id: l.id,
    slug: l.slug,
    title: pick(l.title_en, l.title_mk, lang),
    address: pick(l.address_en, l.address_mk, lang),
    image: l.image,
    thumbnailImage: l.thumbnail_image,
    blurhash: l.blurhash,
    category: cat?.slug ? { id: cat.id, slug: cat.slug, name: categoryName(cat, lang) } : null,
    // Greek: the place's Greek tags, and none for a place that has no Greek text, so that no English stands in a Greek sentence.
    tags: lang === "el" ? GREEK_PLACE_TEXTS[l.slug]?.tags ?? [] : pickArray<string>(l.tags_en, l.tags_mk, lang),
    featured: Boolean(l.featured),
    trending: Boolean(l.trending),
    hours,
    open: listingOpen(l, hours),
    updatedAt: l.updated_at ?? null,
  };
}

/** Featured first, then alphabetical: the order every listing list on the site uses. */
function byFeaturedThenTitle(a: ListingCard, b: ListingCard): number {
  return Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title);
}

export async function getAllListings(lang: Locale): Promise<ListingCard[]> {
  const { data, error } = await supabase.from("listings").select(LISTING_CARD_COLUMNS).eq("is_active", true);
  if (error) throw error;
  return (data ?? []).map((l) => toListingCard(l, lang)).sort(byFeaturedThenTitle);
}

export async function getListingsByCategory(categoryId: number, lang: Locale): Promise<ListingCard[]> {
  // Listings also appear in their extra categories (listing_categories).
  const { data: extra } = await supabase
    .from("listing_categories")
    .select("listing_id")
    .eq("category_id", categoryId);
  const extraIds = (extra ?? []).map((r: { listing_id: number }) => r.listing_id);
  const { data, error } = await supabase
    .from("listings")
    .select(LISTING_CARD_COLUMNS)
    .or(extraIds.length ? `category_id.eq.${categoryId},id.in.(${extraIds.join(",")})` : `category_id.eq.${categoryId}`)
    .eq("is_active", true);
  if (error) throw error;
  return (data ?? []).map((l) => toListingCard(l, lang)).sort(byFeaturedThenTitle);
}

async function getListingsByIds(ids: number[], lang: Locale): Promise<ListingCard[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase.from("listings").select(LISTING_CARD_COLUMNS).in("id", ids).eq("is_active", true);
  if (error) throw error;
  return (data ?? []).map((l) => toListingCard(l, lang)).sort(byFeaturedThenTitle);
}

function toMenu(raw: unknown): MenuSection[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((s: Row) => ({
      heading: typeof s?.heading === "string" ? s.heading : "",
      items: (Array.isArray(s?.items) ? s.items : [])
        .map((i: Row) => ({
          name: typeof i?.name === "string" ? i.name.trim() : "",
          price: i?.price == null ? "" : String(i.price).trim(),
          description: typeof i?.description === "string" ? i.description.trim() : "",
        }))
        .filter((i: MenuItem) => i.name !== ""),
    }))
    .filter((s) => s.items.length > 0);
}

/** The price list on a Greek page: Greek headings, and Greek names for the dishes and drinks that have one. */
function greekMenu(menu: MenuSection[]): MenuSection[] {
  return menu.map((s) => ({
    heading: GREEK_MENU_HEADINGS[s.heading.trim()] ?? s.heading,
    items: s.items.map((i) => ({ ...i, name: GREEK_MENU_ITEMS[i.name] ?? i.name })),
  }));
}

export async function getListingBySlug(slug: string, lang: Locale): Promise<ListingDetail | null> {
  const { data, error } = await supabase
    .from("listings")
    .select("*, category:categories!listings_category_id_fkey(id, slug, name_en, name_mk)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const menu = toMenu(lang === "mk" && Array.isArray(data.menu_mk) && data.menu_mk.length > 0 ? data.menu_mk : data.menu_en);
  const card = toListingCard(data, lang);
  const greek = lang === "el" ? GREEK_PLACE_TEXTS[data.slug] : undefined;
  if (greek) {
    return {
      ...card,
      altTitle: null,
      description: greek.description,
      amenitiesTitle: greek.amenitiesTitle ?? "",
      amenities: greek.amenities ?? [],
      menuLabel: "",
      menu: greekMenu(menu),
      menuUrl: data.menu_url || null,
      phoneNumber: data.phone_number || null,
      facebookUrl: data.facebook_url || null,
      instagramUrl: data.instagram_url || null,
      websiteUrl: data.website_url || null,
      googleMapsUrl: data.google_maps_url || null,
      images: collectImages(data),
    };
  }
  const other = ((lang === "mk" ? data.title_en : data.title_mk) ?? "").trim();
  return {
    ...card,
    altTitle: other && other.toLowerCase() !== card.title.trim().toLowerCase() ? other : null,
    description: pick(data.description_en, data.description_mk, lang),
    amenitiesTitle: pick(data.amenities_title_en, data.amenities_title_mk, lang),
    amenities: pickAmenities(data.amenities_en, data.amenities_mk, lang),
    menuLabel: pick(data.menu_label_en, data.menu_label_mk, lang),
    menu,
    menuUrl: data.menu_url || null,
    phoneNumber: data.phone_number || null,
    facebookUrl: data.facebook_url || null,
    instagramUrl: data.instagram_url || null,
    websiteUrl: data.website_url || null,
    googleMapsUrl: data.google_maps_url || null,
    images: collectImages(data),
  };
}

/** Guides that have this place among their linked places, newest first. */
async function getGuidesForListing(listingId: number, lang: Locale): Promise<BlogCard[]> {
  const links = await supabase.from("listing_blogs").select("blog_id").eq("listing_id", listingId);
  const ids = (links.data ?? []).map((r) => r.blog_id);
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from("blogs")
    .select(BLOG_CARD_COLUMNS)
    .in("id", ids)
    .eq("is_active", true)
    .eq("published", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).filter((b) => inLanguage(b, lang)).map((b) => toBlogCard(b, lang));
}

/** Promotions, events and guides attached to a listing, plus other places in its category. */
export async function getListingRelations(listing: ListingDetail, lang: Locale) {
  const [promoLinks, eventLinks, sameCategory, guides] = await Promise.all([
    supabase.from("listing_promotions").select("promotion_id").eq("listing_id", listing.id),
    supabase.from("event_listings").select("event_id").eq("listing_id", listing.id),
    listing.category ? getListingsByCategory(listing.category.id, lang) : Promise.resolve([]),
    getGuidesForListing(listing.id, lang),
  ]);
  const promoIds = (promoLinks.data ?? []).map((r) => r.promotion_id);
  const eventIds = (eventLinks.data ?? []).map((r) => r.event_id);
  // Events and deals have no Greek texts, so a Greek page of a place does not list them.
  const [promotions, events] = lang === "el" ? [[], []] : await Promise.all([
    promoIds.length ? getPromotionsByIds(promoIds, lang) : Promise.resolve([]),
    eventIds.length ? getEventsByIds(eventIds, lang) : Promise.resolve([]),
  ]);
  // The four that follow this place in its category, not the first four for everyone: in a big category those got all the links.
  const own = rotated(sameCategory, sameCategory.findIndex((l) => l.id === listing.id) + 1).filter((l) => l.id !== listing.id).slice(0, 4);
  let similar = own;
  if (similar.length < 4) {
    const taken = new Set([listing.id, ...similar.map((l) => l.id)]);
    const all = await getAllListings(lang);
    const byId = new Map(all.map((l) => [l.id, l]));
    const order = fillerPlan(all.map((l) => ({ id: l.id, category: l.category?.id ?? null, canFill: Boolean(l.image) }))).get(listing.id) ?? [];
    const others = order.filter((id) => !taken.has(id)).flatMap((id) => byId.get(id) ?? []);
    similar = [...similar, ...others.slice(0, 4 - similar.length)];
  }
  return {
    promotions: promotions.filter((p) => !p.expired),
    events: events.filter((e) => !e.past),
    guides,
    similar,
    // Places of other kinds fill the row where the category has fewer than four others.
    mixed: similar.length > own.length,
  };
}

// ---- events ----------------------------------------------------------------

const EVENT_CARD_COLUMNS =
  "id, slug, title_en, title_mk, date_time, location_en, location_mk, entry_price_en, entry_price_mk, image, thumbnail_image, blurhash, join_count, featured, created_at, updated_at";

function toEventCard(e: Row, lang: Locale): EventCard {
  const date = parseEventDate(e.date_time ?? "", e.created_at);
  return {
    id: e.id,
    slug: e.slug,
    title: pick(e.title_en, e.title_mk, lang),
    dateTime: e.date_time ?? "",
    date,
    past: isPast(date),
    running: Boolean(date?.end) && !isPast(date) && skopjeDateKey(date!.date) < skopjeDateKey(),
    location: pick(e.location_en, e.location_mk, lang),
    entryPrice: pick(e.entry_price_en, e.entry_price_mk, lang),
    image: e.image,
    thumbnailImage: e.thumbnail_image,
    blurhash: e.blurhash,
    joinCount: e.join_count ?? 0,
    featured: Boolean(e.featured),
    updatedAt: e.updated_at ?? null,
  };
}

/** Upcoming first by date (undated ones after), past events last. One that already runs for days comes right after today's. */
function byUpcoming(a: EventCard, b: EventCard): number {
  if (a.past !== b.past) return a.past ? 1 : -1;
  const tomorrow = Date.parse(tomorrowKey());
  const at = ({ date, past }: EventCard) => (!date ? Number.MAX_SAFE_INTEGER : date.end && !past ? Math.max(date.date.getTime(), tomorrow) : date.date.getTime());
  return a.past ? at(b) - at(a) : at(a) - at(b);
}

export async function getAllEvents(lang: Locale): Promise<EventCard[]> {
  const { data, error } = await supabase.from("events").select(EVENT_CARD_COLUMNS).eq("is_active", true);
  if (error) throw error;
  return (data ?? []).map((e) => toEventCard(e, lang)).sort(byUpcoming);
}

async function getEventsByIds(ids: number[], lang: Locale): Promise<EventCard[]> {
  const { data, error } = await supabase.from("events").select(EVENT_CARD_COLUMNS).in("id", ids).eq("is_active", true);
  if (error) throw error;
  return (data ?? []).map((e) => toEventCard(e, lang)).sort(byUpcoming);
}

export async function getEventBySlug(slug: string, lang: Locale): Promise<EventDetail | null> {
  const { data, error } = await supabase.from("events").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const links = await supabase.from("event_listings").select("listing_id").eq("event_id", data.id);
  const venues = await getListingsByIds((links.data ?? []).map((r) => r.listing_id), lang);
  return {
    ...toEventCard(data, lang),
    description: pick(data.description_en, data.description_mk, lang),
    ageLimit: pick(data.age_limit_en, data.age_limit_mk, lang),
    expectations: pickArray<{ icon: string; text: string }>(data.expectations_en, data.expectations_mk, lang),
    phoneNumber: data.phone_number || null,
    facebookUrl: data.facebook_url || null,
    instagramUrl: data.instagram_url || null,
    websiteUrl: data.website_url || null,
    googleMapsUrl: data.google_maps_url || null,
    images: collectImages(data),
    venues,
  };
}

// ---- promotions --------------------------------------------------------------

const PROMOTION_CARD_COLUMNS =
  "id, slug, title_en, title_mk, tags_en, tags_mk, image, thumbnail_image, blurhash, valid_until, has_discount_code, discount_code, featured, updated_at, listing_promotions(listings(title_en, title_mk))";

function toPromotionCard(p: Row, lang: Locale): PromotionCard {
  const at = p.listing_promotions?.[0]?.listings;
  return {
    id: p.id,
    slug: p.slug,
    title: pick(p.title_en, p.title_mk, lang),
    place: at ? pick(at.title_en, at.title_mk, lang) : "",
    tags: pickArray<string>(p.tags_en, p.tags_mk, lang),
    image: p.image,
    thumbnailImage: p.thumbnail_image,
    blurhash: p.blurhash,
    validUntil: p.valid_until,
    expired: isExpired(p.valid_until),
    hasDiscountCode: Boolean(p.has_discount_code),
    discountCode: p.has_discount_code && p.discount_code ? p.discount_code : null,
    featured: Boolean(p.featured),
    updatedAt: p.updated_at ?? null,
  };
}

function byActiveThenFeatured(a: PromotionCard, b: PromotionCard): number {
  return Number(a.expired) - Number(b.expired) || Number(b.featured) - Number(a.featured);
}

export async function getAllPromotions(lang: Locale): Promise<PromotionCard[]> {
  const { data, error } = await supabase
    .from("promotions")
    .select(PROMOTION_CARD_COLUMNS)
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((p) => toPromotionCard(p, lang)).sort(byActiveThenFeatured);
}

async function getPromotionsByIds(ids: number[], lang: Locale): Promise<PromotionCard[]> {
  const { data, error } = await supabase.from("promotions").select(PROMOTION_CARD_COLUMNS).in("id", ids).eq("is_active", true);
  if (error) throw error;
  return (data ?? []).map((p) => toPromotionCard(p, lang)).sort(byActiveThenFeatured);
}

export async function getPromotionBySlug(slug: string, lang: Locale): Promise<PromotionDetail | null> {
  const { data, error } = await supabase.from("promotions").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const links = await supabase.from("listing_promotions").select("listing_id").eq("promotion_id", data.id);
  const listings = await getListingsByIds((links.data ?? []).map((r) => r.listing_id), lang);
  return {
    ...toPromotionCard(data, lang),
    place: listings[0]?.title ?? "",
    description: pick(data.description_en, data.description_mk, lang),
    address: pick(data.address_en, data.address_mk, lang),
    phoneNumber: data.phone_number || null,
    facebookUrl: data.facebook_url || null,
    instagramUrl: data.instagram_url || null,
    website: data.website || null,
    googleMapsUrl: data.google_maps_url || null,
    images: collectImages(data),
    listings,
  };
}

// ---- blogs -----------------------------------------------------------------

const BLOG_CARD_COLUMNS =
  "id, slug, title_en, title_mk, subtitle_en, subtitle_mk, author_en, author_mk, category, read_time_minutes, image, thumbnail_image, blurhash, created_at, updated_at";

/** Greek lists show only the guides that have a Greek text. */
function inLanguage(b: Row, lang: Locale): boolean {
  return lang !== "el" || Boolean(GREEK_GUIDE_TEXTS[b.slug]);
}

function toBlogCard(b: Row, lang: Locale): BlogCard {
  const greek = lang === "el" ? GREEK_GUIDE_TEXTS[b.slug] : undefined;
  return {
    id: b.id,
    slug: b.slug,
    title: greek?.title ?? pick(b.title_en, b.title_mk, lang),
    subtitle: greek?.subtitle ?? pick(b.subtitle_en, b.subtitle_mk, lang),
    author: greek ? GREEK_AUTHOR : pick(b.author_en, b.author_mk, lang),
    category: b.category,
    readTimeMinutes: b.read_time_minutes,
    image: b.image,
    thumbnailImage: b.thumbnail_image,
    blurhash: b.blurhash,
    createdAt: b.created_at,
    updatedAt: b.updated_at ?? null,
  };
}

export async function getAllBlogPosts(lang: Locale): Promise<BlogCard[]> {
  const { data, error } = await supabase
    .from("blogs")
    .select(BLOG_CARD_COLUMNS)
    .eq("is_active", true)
    .eq("published", true)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  const posts = (data ?? []).filter((b) => inLanguage(b, lang)).map((b) => toBlogCard(b, lang));
  // The Greek guides in their own order: the one for visitors from Greece leads.
  const order: readonly string[] = GREEK_GUIDES;
  return lang === "el" ? posts.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug)) : posts;
}

export async function getBlogPostBySlug(slug: string, lang: Locale): Promise<BlogDetail | null> {
  const { data, error } = await supabase
    .from("blogs")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .eq("published", true)
    .maybeSingle();
  if (error) throw error;
  if (!data || !inLanguage(data, lang)) return null;
  const greek = lang === "el" ? GREEK_GUIDE_TEXTS[data.slug] : undefined;
  const [sections, links] = await Promise.all([
    supabase.from("blog_sections").select("title_en, title_mk, content_en, content_mk").eq("blog_id", data.id).order("order_index"),
    supabase.from("listing_blogs").select("listing_id").eq("blog_id", data.id),
  ]);
  const listings = await getListingsByIds((links.data ?? []).map((r) => r.listing_id), lang);
  return {
    ...toBlogCard(data, lang),
    content: greek?.content ?? pick(data.content_en, data.content_mk, lang),
    tags: Array.isArray(data.tags) ? data.tags : [],
    images: collectImages(data),
    sections: greek?.sections ?? (sections.data ?? [])
      .map((s) => ({ title: pick(s.title_en, s.title_mk, lang), content: pick(s.content_en, s.content_mk, lang) }))
      .filter((s) => s.title || s.content),
    // The button's words have no Greek text, so a Greek guide has no button.
    ctaTitle: greek ? "" : pick(data.cta_button_title_en, data.cta_button_title_mk, lang),
    ctaSubtitle: greek ? "" : pick(data.cta_button_subtitle_en, data.cta_button_subtitle_mk, lang),
    // One address for both languages: on this site it opens in the language of the page.
    ctaUrl: data.cta_button_url?.replace(/^https?:\/\/(?:www\.)?gogevgelija\.com(?!\/(?:mk|en|get-app)(?:\/|$))/, `${SITE_URL}/${lang}`) || null,
    listings,
  };
}

// ---- search ------------------------------------------------------------------

/** Plain-text search over places, events and promotions (both languages). */
export async function search(query: string, lang: Locale) {
  const q = query.trim().replace(/[%,()]/g, " ").slice(0, 80);
  if (q.length < 2) return { listings: [], events: [], promotions: [] };
  const like = `%${q}%`;
  const [listings, events, promotions] = await Promise.all([
    supabase.from("listings").select(LISTING_CARD_COLUMNS).eq("is_active", true)
      .or(`title_en.ilike.${like},title_mk.ilike.${like},description_en.ilike.${like},description_mk.ilike.${like},address_en.ilike.${like}`).limit(24),
    supabase.from("events").select(EVENT_CARD_COLUMNS).eq("is_active", true)
      .or(`title_en.ilike.${like},title_mk.ilike.${like},location_en.ilike.${like},location_mk.ilike.${like}`).limit(12),
    supabase.from("promotions").select(PROMOTION_CARD_COLUMNS).eq("is_active", true)
      .or(`title_en.ilike.${like},title_mk.ilike.${like}`).limit(12),
  ]);
  return {
    listings: (listings.data ?? []).map((l) => toListingCard(l, lang)).sort(byFeaturedThenTitle),
    events: (events.data ?? []).map((e) => toEventCard(e, lang)).sort(byUpcoming),
    promotions: (promotions.data ?? []).map((p) => toPromotionCard(p, lang)).sort(byActiveThenFeatured),
  };
}
