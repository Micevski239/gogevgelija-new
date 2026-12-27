import { describe, expect, it } from "vitest";
import type { EventCard } from "./content";
import { parseEventDate } from "./dates";
import { inNewYearProgram, isNewYearDeal, newYearOf, newYearProgram, venuesOf } from "./new-year";

const event = (id: number, dateTime: string, location = "Bacardi"): EventCard => ({
  id, slug: `e${id}`, title: `Event ${id}`, dateTime, date: parseEventDate(dateTime, "2026-12-10T10:00:00Z"), past: false, running: false,
  location, entryPrice: "", image: null, thumbnailImage: null, blurhash: null, joinCount: 0, featured: false, updatedAt: null,
});

describe("newYearOf", () => {
  it("is the coming year for most of the year", () => {
    expect(newYearOf(new Date("2026-12-27T12:00:00+01:00"))).toBe(2027);
    expect(newYearOf(new Date("2027-03-01T12:00:00+01:00"))).toBe(2028);
  });

  it("stays on the year that has just begun through 10 January, in Gevgelija time", () => {
    expect(newYearOf(new Date("2026-12-31T23:30:00+01:00"))).toBe(2027);
    expect(newYearOf(new Date("2027-01-01T00:30:00+01:00"))).toBe(2027);
    expect(newYearOf(new Date("2027-01-10T23:00:00+01:00"))).toBe(2027);
    expect(newYearOf(new Date("2027-01-11T08:00:00+01:00"))).toBe(2028);
  });
});

describe("newYearProgram", () => {
  const events = [
    event(1, "31.12, 22:00", "Velvicia"),
    event(2, "31.12, 14:00", "Daily"),
    event(3, "31.12"),
    event(4, "01.01, 21:00", "Daily"),
    event(5, "02.01, 21:00"),
    event(6, "30.12, 21:00"),
    event(7, "05.12.2026 – 09.01.2027"),
    event(8, "12.12 – 27.12"),
    event(9, "some day"),
  ];
  const p = newYearProgram(events, 2027);

  it("puts the evenings of 31 December first, by the hour they start", () => {
    expect(p.eve.map((e) => e.id)).toEqual([3, 2, 1]);
  });

  it("keeps 1 and 2 January apart and leaves other days out", () => {
    expect(p.after.map((e) => e.id)).toEqual([4, 5]);
    expect([...p.eve, ...p.after, ...p.season].map((e) => e.id)).not.toContain(6);
  });

  it("takes a program of several days only when it is on during the night itself", () => {
    expect(p.season.map((e) => e.id)).toEqual([7]);
  });

  it("is empty for another year", () => {
    const next = newYearProgram(events, 2028);
    expect(next.eve.length + next.after.length + next.season.length).toBe(0);
  });

  it("names each venue once", () => {
    expect(venuesOf(p.eve)).toEqual(["Bacardi", "Daily", "Velvicia"]);
  });
});

describe("inNewYearProgram", () => {
  const now = new Date("2026-12-27T12:00:00+01:00");
  it("is true for the night itself and the two days after, false for an ordinary evening", () => {
    expect(inNewYearProgram(event(1, "31.12, 22:00"), now)).toBe(true);
    expect(inNewYearProgram(event(2, "01.01, 21:00"), now)).toBe(true);
    expect(inNewYearProgram(event(3, "30.12, 21:00"), now)).toBe(false);
  });
});

describe("isNewYearDeal", () => {
  it("reads the title in both languages and both cases", () => {
    expect(isNewYearDeal("Нова Година за Двајца во Hotel Sky")).toBe(true);
    expect(isNewYearDeal("Новогодишен попуст")).toBe(true);
    expect(isNewYearDeal("New Year's Eve Package for Two")).toBe(true);
    expect(isNewYearDeal("Летна понуда")).toBe(false);
  });
});
