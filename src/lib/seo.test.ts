import { describe, expect, it } from "vitest";
import { alternateLocales, bulkStamps, gluedTopPage, pageMetadata, rotated, withoutGluedDigit } from "./seo";

// Characterization tests: they pin today's canonical, hreflang and Open Graph output,
// so a refactor of the URL builders cannot change it.
const S = "https://www.gogevgelija.com";

describe("alternateLocales", () => {
  it("builds the canonical and the mk, en, x-default map in that key order", () => {
    const alt = alternateLocales("mk", "/x");
    expect(alt).toEqual({
      canonical: `${S}/mk/x`,
      languages: { mk: `${S}/mk/x`, en: `${S}/en/x`, "x-default": `${S}/en/x` },
    });
    expect(Object.keys((alt as { languages: object }).languages)).toEqual(["mk", "en", "x-default"]);
  });
});

describe("pageMetadata", () => {
  const base = { title: "Наслов", description: "Опис на страницата." };

  it("mk home", () => {
    expect(pageMetadata({ lang: "mk", path: "", ...base })).toEqual({
      title: "Наслов",
      description: "Опис на страницата.",
      alternates: { canonical: `${S}/mk`, languages: { mk: `${S}/mk`, en: `${S}/en`, el: `${S}/el`, "x-default": `${S}/en` } },
      robots: undefined,
      openGraph: {
        type: "website",
        siteName: "GoGevgelija",
        title: "Наслов",
        description: "Опис на страницата.",
        url: `${S}/mk`,
        locale: "mk_MK",
        alternateLocale: ["en_US", "el_GR"],
        images: [{ url: "/hero.webp", alt: "Наслов" }],
      },
      twitter: { card: "summary_large_image", title: "Наслов", description: "Опис на страницата.", images: ["/hero.webp"] },
    });
  });

  it("en /mesta keeps key order and the en Open Graph locale", () => {
    const m = pageMetadata({ lang: "en", path: "/mesta", title: "Places", description: "All places.", image: "https://cdn.example/a.webp" });
    expect(m.alternates).toEqual({
      canonical: `${S}/en/mesta`,
      languages: { mk: `${S}/mk/mesta`, en: `${S}/en/mesta`, el: `${S}/el/mesta`, "x-default": `${S}/en/mesta` },
    });
    expect(Object.keys((m.alternates as { languages: object }).languages)).toEqual(["mk", "en", "el", "x-default"]);
    expect(m.openGraph).toEqual({
      type: "website",
      siteName: "GoGevgelija",
      title: "Places",
      description: "All places.",
      url: `${S}/en/mesta`,
      locale: "en_US",
      alternateLocale: ["mk_MK", "el_GR"],
      images: [{ url: "https://cdn.example/a.webp", alt: "Places" }],
    });
    expect(Object.keys(m)).toEqual(["title", "description", "alternates", "robots", "openGraph", "twitter"]);
  });

  it("mk /mesta", () => {
    const m = pageMetadata({ lang: "mk", path: "/mesta", ...base });
    expect(m.alternates).toEqual({
      canonical: `${S}/mk/mesta`,
      languages: { mk: `${S}/mk/mesta`, en: `${S}/en/mesta`, el: `${S}/el/mesta`, "x-default": `${S}/en/mesta` },
    });
    expect((m.openGraph as { url: string }).url).toBe(`${S}/mk/mesta`);
  });

  it("a Greek page is its own canonical; a page without Greek names only two languages", () => {
    const m = pageMetadata({ lang: "el", path: "/mesta", ...base });
    expect((m.alternates as { canonical: string }).canonical).toBe(`${S}/el/mesta`);
    expect((m.openGraph as { locale: string }).locale).toBe("el_GR");
    const n = pageMetadata({ lang: "en", path: "/nastani", ...base });
    expect(Object.keys((n.alternates as { languages: object }).languages)).toEqual(["mk", "en", "x-default"]);
    expect((n.openGraph as { alternateLocale: string[] }).alternateLocale).toEqual(["mk_MK"]);
  });

  it("en home", () => {
    const m = pageMetadata({ lang: "en", path: "", ...base });
    expect((m.alternates as { canonical: string }).canonical).toBe(`${S}/en`);
    expect((m.openGraph as { url: string }).url).toBe(`${S}/en`);
  });

  it("noindex and absolute title", () => {
    const m = pageMetadata({ lang: "mk", path: "/prebaruvanje", noindex: true, absoluteTitle: true, ...base });
    expect(m.robots).toEqual({ index: false, follow: true });
    expect(m.title).toEqual({ absolute: "Наслов" });
  });

  it("article type", () => {
    const m = pageMetadata({ lang: "en", path: "/blog/a", type: "article", ...base });
    expect((m.openGraph as { type: string }).type).toBe("article");
    expect((m.openGraph as { url: string }).url).toBe(`${S}/en/blog/a`);
  });
});

describe("addresses crawled with a digit glued on", () => {
  it("offers the slug without its last digit, also when the real slug ends in a digit", () => {
    expect(withoutGluedDigit("daily-coffee-house3")).toBe("daily-coffee-house");
    expect(withoutGluedDigit("ju-band-at-restaurant-velvicia-22")).toBe("ju-band-at-restaurant-velvicia-2");
  });
  it("offers nothing for a slug that does not end in a digit, or is one digit long", () => {
    expect(withoutGluedDigit("daily-coffee-house")).toBeNull();
    expect(withoutGluedDigit("3")).toBeNull();
  });
  it("knows the first-level pages and nothing else", () => {
    expect(gluedTopPage("vodic1")).toBe("/vodic");
    expect(gluedTopPage("otvoreno-sega1")).toBe("/otvoreno-sega");
    expect(gluedTopPage("vodic2")).toBeNull();
    expect(gluedTopPage("nesto1")).toBeNull();
  });
});

describe("bulkStamps", () => {
  const job = "2026-12-27T18:00:00.157567+00:00";
  const edit = "2026-12-16T09:12:44.1+00:00";
  const row = (updated_at: string | null) => ({ updated_at });
  it("marks a time shared by most rows, and keeps a real edit", () => {
    const stamps = bulkStamps([row(job), row(job), row(job), row(job), row(edit), row(null)]);
    expect(stamps.has(job)).toBe(true);
    expect(stamps.has(edit)).toBe(false);
  });
  it("keeps a time shared by a few rows edited together", () => {
    const stamps = bulkStamps([row(edit), row(edit), row(edit), row("a"), row("b"), row("c"), row("d")]);
    expect(stamps.size).toBe(0);
  });
});

describe("rotated", () => {
  it("begins at the given item and wraps round, keeping every item once", () => {
    expect(rotated([1, 2, 3, 4], 1)).toEqual([2, 3, 4, 1]);
    expect(rotated([1, 2, 3, 4], 6)).toEqual([3, 4, 1, 2]);
    expect(rotated([1, 2, 3, 4], 0)).toEqual([1, 2, 3, 4]);
    expect(rotated([], 3)).toEqual([]);
  });
});
