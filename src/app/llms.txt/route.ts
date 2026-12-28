import { getAllBlogPosts, getListingCategories } from "@/lib/content";
import { NEW_YEAR_PATH } from "@/lib/new-year";
import { VALENTINE_PATH } from "@/lib/valentines";
import { CITY, CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 3600;

/**
 * A plain-text map of the site for AI assistants (the llms.txt convention): what the site
 * is and where its main pages are. Built from the same data as the sitemap.
 */
export async function GET() {
  const [categories, guides] = await Promise.all([getListingCategories("en"), getAllBlogPosts("en")]);
  const link = (title: string, path: string, note?: string) => `- [${title}](${SITE_URL}${path})${note ? `: ${note}` : ""}`;

  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> City guide for ${CITY.name.en}, North Macedonia (postal code ${CITY.postalCode}, on the border with Greece). Local businesses with opening hours and contact details, events, current deals and practical guides. Every page exists in Macedonian (/mk) and English (/en).`,
    "",
    "## Main pages",
    link("Places", "/en/mesta", "all listed businesses"),
    link("Open now", "/en/otvoreno-sega", "businesses open at this moment, Europe/Skopje time"),
    link("Events", "/en/nastani", "upcoming events in the city"),
    link("New Year in Gevgelija", `/en${NEW_YEAR_PATH}`, "where to see in the New Year: venues, entry prices and bookings, refilled every December"),
    link("Valentine's Day in Gevgelija", `/en${VALENTINE_PATH}`, "events on 14 February, restaurants, flowers and gifts, places to stay; refilled every February"),
    link("Deals", "/en/promocii", "current promotions and discount codes"),
    link("Guides", "/en/blog", "practical guides for visitors and residents"),
    "",
    "## Categories",
    ...categories.map((c) => link(c.name, `/en/kategorija/${c.slug}`, `${c.listingCount} ${c.listingCount === 1 ? "place" : "places"}`)),
    ...(guides.length ? ["", "## Guides", ...guides.map((g) => link(g.title, `/en/blog/${g.slug}`, g.subtitle || undefined))] : []),
    "",
    "## Notes",
    "- Macedonian versions use the same paths under /mk.",
    `- Full URL list: ${SITE_URL}/sitemap.xml`,
    `- Contact: ${CONTACT_EMAIL}`,
    "",
  ];

  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
