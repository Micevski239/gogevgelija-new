import { describe, expect, it } from "vitest";
import { GREEK_CATEGORIES, GREEK_GUIDES, GREEK_PLACES, hasGreek, localPath, pageLocales } from "./greek-pages";
import { GREEK_CATEGORY_NAMES, GREEK_GUIDE_TEXTS, GREEK_PLACE_TEXTS } from "./greek-content";
import { locales } from "./i18n";

describe("published Greek pages", () => {
  it("has a text for every page on the list, and no text without a page", () => {
    for (const s of GREEK_CATEGORIES) expect(GREEK_CATEGORY_NAMES[s], s).toBeTruthy();
    expect(Object.keys(GREEK_PLACE_TEXTS).sort()).toEqual([...GREEK_PLACES].sort());
    expect(Object.keys(GREEK_GUIDE_TEXTS).sort()).toEqual([...GREEK_GUIDES].sort());
    for (const s of GREEK_PLACES) expect(GREEK_PLACE_TEXTS[s].description.length, s).toBeGreaterThan(40);
    for (const s of GREEK_GUIDES) expect(GREEK_GUIDE_TEXTS[s].sections.length, s).toBeGreaterThan(0);
  });

  it("writes Greek in Greek letters, never in Cyrillic", () => {
    const all = JSON.stringify([GREEK_CATEGORY_NAMES, GREEK_PLACE_TEXTS, GREEK_GUIDE_TEXTS]);
    expect(all).not.toMatch(/[\u0400-\u04FF]/);
    for (const s of GREEK_PLACES) expect(GREEK_PLACE_TEXTS[s].description, s).toMatch(/[\u0370-\u03FF]/);
  });

  it("knows which paths are Greek", () => {
    expect(hasGreek("")).toBe(true);
    expect(hasGreek("/mesta")).toBe(true);
    expect(hasGreek("/mesta/")).toBe(true);
    expect(hasGreek("/mesta/pizza-capri")).toBe(true);
    expect(hasGreek("/kategorija/food")).toBe(true);
    expect(hasGreek("/kategorija/fitness")).toBe(false);
    expect(hasGreek("/nastani")).toBe(false);
    expect(hasGreek("/blog/bogorodica-border-crossing-guide")).toBe(false);
  });

  it("names Greek as a language only where the page exists", () => {
    expect(pageLocales("/mesta", locales)).toEqual(["mk", "en", "el"]);
    expect(pageLocales("/nastani", locales)).toEqual(["mk", "en"]);
  });

  it("links a Greek page to Greek where it exists and to English otherwise", () => {
    expect(localPath("el", "/mesta")).toBe("/el/mesta");
    expect(localPath("el", "")).toBe("/el");
    expect(localPath("el", "/nastani")).toBe("/en/nastani");
    expect(localPath("el", "/vodic#prakticno")).toBe("/en/vodic#prakticno");
    expect(localPath("el", "/blog?x=1")).toBe("/el/blog?x=1");
    expect(localPath("mk", "/nastani")).toBe("/mk/nastani");
    expect(localPath("en", "/mesta/pizza-capri")).toBe("/en/mesta/pizza-capri");
  });
});
