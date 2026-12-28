import { describe, expect, it } from "vitest";
import type { EventCard } from "./content";
import { parseEventDate } from "./dates";
import { inValentineProgram, inValentineSeason, isValentineTitle, sellsGifts, valentineProgram, valentineYear } from "./valentines";

const event = (id: number, dateTime: string, title = `Event ${id}`): EventCard => ({
  id, slug: `e${id}`, title, dateTime, date: parseEventDate(dateTime, "2027-01-20T10:00:00Z"), past: false, running: false,
  location: "Bacardi", entryPrice: "", image: null, thumbnailImage: null, blurhash: null, joinCount: 0, featured: false, updatedAt: null,
});

describe("valentineYear", () => {
  it("is the coming 14 February", () => {
    expect(valentineYear(new Date("2026-12-28T12:00:00+01:00"))).toBe(2027);
    expect(valentineYear(new Date("2027-02-14T22:00:00+01:00"))).toBe(2027);
    expect(valentineYear(new Date("2027-06-01T12:00:00+02:00"))).toBe(2028);
  });

  it("stays on the day that has just passed through 20 February, in Gevgelija time", () => {
    expect(valentineYear(new Date("2027-02-20T23:30:00+01:00"))).toBe(2027);
    expect(valentineYear(new Date("2027-02-21T00:30:00+01:00"))).toBe(2028);
  });
});

describe("inValentineSeason", () => {
  it("opens eight weeks before the day and closes after it", () => {
    expect(inValentineSeason(new Date("2026-12-19T12:00:00+01:00"))).toBe(false);
    expect(inValentineSeason(new Date("2026-12-20T12:00:00+01:00"))).toBe(true);
    expect(inValentineSeason(new Date("2027-02-14T23:00:00+01:00"))).toBe(true);
    expect(inValentineSeason(new Date("2027-02-15T08:00:00+01:00"))).toBe(false);
    expect(inValentineSeason(new Date("2027-07-01T08:00:00+02:00"))).toBe(false);
  });
});

describe("valentineProgram", () => {
  const events = [
    event(1, "14.02, 21:00"),
    event(2, "14.02, 12:00", "Св. Трифун"),
    event(3, "13.02, 22:00", "Valentine's party"),
    event(4, "13.02, 22:00", "DJ night"),
    event(5, "05.02, 22:00", "Вечер за вљубените"),
    event(6, "10.02.2027 – 16.02.2027"),
    event(7, "15.02, 21:00"),
    event(8, "some day"),
  ];
  const p = valentineProgram(events, 2027);

  it("takes every evening of 14 February, and from the week before only those that name the day", () => {
    expect(p.day.map((e) => e.id)).toEqual([3, 2, 1]);
  });

  it("takes a program of several days only when it is on during the day itself", () => {
    expect(p.season.map((e) => e.id)).toEqual([6]);
  });

  it("is empty for another year", () => {
    const next = valentineProgram(events, 2028);
    expect(next.day.length + next.season.length).toBe(0);
  });

  it("knows whether one event is on the page", () => {
    const now = new Date("2027-01-20T10:00:00Z");
    expect(inValentineProgram(events[0], now)).toBe(true);
    expect(inValentineProgram(events[3], now)).toBe(false);
  });
});

describe("words that name the day or a gift", () => {
  it("reads the day in both languages", () => {
    for (const t of ["Ден на вљубените", "Свети Валентајн во Bacardi", "Valentine’s dinner", "Valentines Party", "Св. Трифун"]) expect(isValentineTitle(t), t).toBe(true);
    expect(isValentineTitle("Нова година")).toBe(false);
  });

  it("finds places with flowers or gifts by their tags", () => {
    expect(sellsGifts(["Подароци", "Балони"])).toBe(true);
    expect(sellsGifts(["Gift Shop"])).toBe(true);
    expect(sellsGifts(["Цвеќе"])).toBe(true);
    expect(sellsGifts(["Пица", "Ресторан"])).toBe(false);
  });
});
