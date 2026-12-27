import { describe, expect, it } from "vitest";
import { otherName, trialMeta } from "./place-names";

const FACTS = "Работно време, контакт и насоки.";
const place = (over: Partial<Parameters<typeof trialMeta>[0]> = {}) => ({
  slug: "pizza-capri",
  title: "Пица Капри",
  altTitle: "Pizza Capri",
  address: "7ми Ноември 57, Гевгелија",
  description: "Пицерија создадена за вистинско уживање во добар вкус.",
  phoneNumber: "+38970000000",
  hours: {} as never,
  menu: [],
  googleMapsUrl: null,
  ...over,
});

describe("trialMeta", () => {
  it("puts the Latin name first, then the city and the Cyrillic name, then only what the page has", () => {
    const m = trialMeta(place(), "mk", FACTS)!;
    expect(m.title).toBe("Pizza Capri Гевгелија (Пица Капри): телефон и работно време");
    expect(m.description).toBe("Pizza Capri (Пица Капри), 7ми Ноември 57, Гевгелија. Работно време, контакт и насоки. Пицерија создадена за вистинско уживање во добар вкус.");
  });
  it("names the menu only when the page has one", () => {
    const m = trialMeta(place({ slug: "gevgelija-mall", title: "Мол", altTitle: "Mall", menu: [{ heading: "Пици", items: [] }] as never }), "mk", FACTS)!;
    expect(m.title).toBe("Mall Гевгелија (Мол): мени, телефон, работно време");
  });
  it("does not repeat the city when the name holds it, and says location when there is no phone", () => {
    const m = trialMeta(place({ slug: "gevgelija-mall", title: "Гевгелија Мол", altTitle: "Gevgelija Mall", phoneNumber: null, address: "Граничен премин Богородица, Гевгелија" }), "mk", FACTS)!;
    expect(m.title).toBe("Gevgelija Mall (Гевгелија Мол): работно време и локација");
  });
  it("leaves the Cyrillic name out of a title longer than a search result shows", () => {
    const b = trialMeta(place({ slug: "bacardi-pizza-restaurant", title: "Бакарди Пица Ресторан", altTitle: "Bacardi Pizza Restaurant" }), "mk", FACTS)!;
    expect(b.title).toBe("Bacardi Pizza Restaurant Гевгелија: телефон и работно време");
    expect(b.description.startsWith("Bacardi Pizza Restaurant (Бакарди Пица Ресторан), ")).toBe(true);
    const m = trialMeta(place({ slug: "dr-hilda-koleva-dental-polyclinic", title: "ПЗУ Д-р Хилда Колева - Дентална Поликлиника", altTitle: "Dr. Hilda Koleva - Dental Polyclinic" }), "mk", FACTS)!;
    expect(m.title).toBe("Dr. Hilda Koleva - Dental Polyclinic Гевгелија: телефон и работно време");
  });
  it("English: the name, the city and the facts", () => {
    const m = trialMeta(place({ title: "Pizza Capri", altTitle: "Пица Капри", address: "7mi Noemvri 57, Gevgelija", description: "A pizzeria." }), "en", "Opening hours, contact and directions.")!;
    expect(m.title).toBe("Pizza Capri Gevgelija: phone and opening hours");
    expect(m.description).toBe("Pizza Capri, 7mi Noemvri 57, Gevgelija. Opening hours, contact and directions. A pizzeria.");
  });
  it("is off for a place outside the trial", () => {
    expect(trialMeta(place({ slug: "daily-coffee-house" }), "mk", FACTS)).toBeNull();
    expect(otherName({ slug: "daily-coffee-house", altTitle: "Daily" })).toBeNull();
    expect(otherName({ slug: "pizza-capri", altTitle: "Pizza Capri" })).toBe("Pizza Capri");
  });
});
