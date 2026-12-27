import { describe, expect, it } from "vitest";
import { alternateLocales, pageMetadata } from "./seo";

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
      alternates: { canonical: `${S}/mk`, languages: { mk: `${S}/mk`, en: `${S}/en`, "x-default": `${S}/en` } },
      robots: undefined,
      openGraph: {
        type: "website",
        siteName: "GoGevgelija",
        title: "Наслов",
        description: "Опис на страницата.",
        url: `${S}/mk`,
        locale: "mk_MK",
        alternateLocale: ["en_US"],
        images: [{ url: "/hero.webp", alt: "Наслов" }],
      },
      twitter: { card: "summary_large_image", title: "Наслов", description: "Опис на страницата.", images: ["/hero.webp"] },
    });
  });

  it("en /mesta keeps key order and the en Open Graph locale", () => {
    const m = pageMetadata({ lang: "en", path: "/mesta", title: "Places", description: "All places.", image: "https://cdn.example/a.webp" });
    expect(m.alternates).toEqual({
      canonical: `${S}/en/mesta`,
      languages: { mk: `${S}/mk/mesta`, en: `${S}/en/mesta`, "x-default": `${S}/en/mesta` },
    });
    expect(Object.keys((m.alternates as { languages: object }).languages)).toEqual(["mk", "en", "x-default"]);
    expect(m.openGraph).toEqual({
      type: "website",
      siteName: "GoGevgelija",
      title: "Places",
      description: "All places.",
      url: `${S}/en/mesta`,
      locale: "en_US",
      alternateLocale: ["mk_MK"],
      images: [{ url: "https://cdn.example/a.webp", alt: "Places" }],
    });
    expect(Object.keys(m)).toEqual(["title", "description", "alternates", "robots", "openGraph", "twitter"]);
  });

  it("mk /mesta", () => {
    const m = pageMetadata({ lang: "mk", path: "/mesta", ...base });
    expect(m.alternates).toEqual({
      canonical: `${S}/mk/mesta`,
      languages: { mk: `${S}/mk/mesta`, en: `${S}/en/mesta`, "x-default": `${S}/en/mesta` },
    });
    expect((m.openGraph as { url: string }).url).toBe(`${S}/mk/mesta`);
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
