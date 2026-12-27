import { SITEMAP_SECTIONS, sitemapSectionUrl } from "@/lib/seo";

export const revalidate = 3600;

/** The sitemap index: one line per kind of page. Search engines and robots.txt keep using this one address. */
export function GET() {
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...SITEMAP_SECTIONS.map((s) => `<sitemap><loc>${sitemapSectionUrl(s)}</loc></sitemap>`),
    "</sitemapindex>",
    "",
  ].join("\n");
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
