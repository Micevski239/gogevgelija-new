import { describe, expect, it } from "vitest";
import { dayMonth, eventWhen, isExpired, isPast, parseEventDate, pastAfter, skopjeDateKey, tomorrowKey, weekday } from "./dates";

describe("parseEventDate", () => {
  it("reads the dashboard's usual DD.MM, HH:MM in Gevgelija winter time", () => {
    // Real row: "IWANNA STRIGGA & BOUZOUKI BAND", created 21 Sep 2026.
    expect(parseEventDate("03.11, 21:00", "2026-09-21T09:53:34Z")!.iso).toBe("2026-11-03T21:00:00+01:00");
  });

  it("uses summer time (+02:00) for summer dates", () => {
    expect(parseEventDate("15.07, 21:00", "2026-06-01T10:00:00Z")!.iso).toBe("2026-07-15T21:00:00+02:00");
  });

  it("switches offset on the DST weekend (last Sunday of October)", () => {
    expect(parseEventDate("24.10, 20:00", "2026-10-01T00:00:00Z")!.iso).toBe("2026-10-24T20:00:00+02:00");
    expect(parseEventDate("26.10, 20:00", "2026-10-01T00:00:00Z")!.iso).toBe("2026-10-26T20:00:00+01:00");
  });

  it("keeps the day of a date with no time on the day the clock changes", () => {
    expect(skopjeDateKey(parseEventDate("28.03.2027")!.date)).toBe("2027-03-28");
    expect(skopjeDateKey(parseEventDate("31.10.2027")!.date)).toBe("2027-10-31");
  });

  it("finds tomorrow on the nights the clock changes", () => {
    expect(tomorrowKey(new Date("2027-03-27T22:30:00Z"))).toBe("2027-03-28");
    expect(tomorrowKey(new Date("2027-10-30T22:30:00Z"))).toBe("2027-11-01");
  });

  it("keeps a date with no time as a plain date", () => {
    const d = parseEventDate("31.10", "2026-08-25T08:18:29Z")!;
    expect(d.iso).toBe("2026-10-31");
    expect(d.hasTime).toBe(false);
  });

  it("rolls into next year when the date is well before the row was created", () => {
    expect(parseEventDate("05.01, 20:00", "2026-12-20T10:00:00Z")!.iso).toBe("2027-01-05T20:00:00+01:00");
  });

  it("does not read the date itself as a time", () => {
    expect(parseEventDate("05.11", "2026-10-01T00:00:00Z")!.hasTime).toBe(false);
  });

  it("accepts an explicit year and ISO dates", () => {
    expect(parseEventDate("12.12.2026, 19:30")!.iso).toBe("2026-12-12T19:30:00+01:00");
    expect(parseEventDate("2026-12-01 18:00")!.iso).toBe("2026-12-01T18:00:00+01:00");
  });

  it("returns null instead of inventing a date", () => {
    expect(parseEventDate("Fri, 20:00")).toBeNull();
    expect(parseEventDate("Every Saturday")).toBeNull();
    expect(parseEventDate("31.02, 20:00", "2026-01-10T00:00:00Z")).toBeNull();
    expect(parseEventDate("10.10, 25:00", "2026-01-10T00:00:00Z")).toBeNull();
    expect(parseEventDate("")).toBeNull();
  });
});

// Real rows from December 2026: the site called these over after their first day.
describe("events that run for several days", () => {
  const program = parseEventDate("16.12.2026 – 13.01.2027", "2026-12-16T10:00:00Z")!;
  it("reads the last day", () => {
    expect(program.iso).toBe("2026-12-16");
    expect(program.endIso).toBe("2027-01-13");
    expect(parseEventDate("12.12 – 27.12", "2026-12-16T10:00:00Z")!.endIso).toBe("2026-12-27");
    expect(parseEventDate("28.12 - 03.01", "2026-12-16T10:00:00Z")!.endIso).toBe("2027-01-03");
  });
  it("keeps it current through its last day", () => {
    expect(isPast(program, new Date("2026-12-25T11:00:00+01:00"))).toBe(false);
    expect(isPast(program, new Date("2027-01-13T23:00:00+01:00"))).toBe(false);
    expect(isPast(program, new Date("2027-01-14T00:30:00+01:00"))).toBe(true);
  });
  it("does not take a time after a dash for a last day", () => {
    expect(parseEventDate("25.12, 21:00 - 02:00", "2026-12-16T10:00:00Z")!.end).toBeUndefined();
    expect(parseEventDate("25.12 - 21.00", "2026-12-16T10:00:00Z")!.end).toBeUndefined();
    expect(parseEventDate("25.12 - 20.10", "2026-12-16T10:00:00Z")!.end).toBeUndefined();
  });
  it("writes the date in words once", () => {
    expect(eventWhen(program, "en")).toBe("16 December - 13 January");
    expect(eventWhen(parseEventDate("12.12 – 27.12", "2026-12-16T10:00:00Z")!, "en")).toBe("12 - 27 December");
    expect(eventWhen(parseEventDate("28.12, 21:00", "2026-12-16T10:00:00Z")!, "mk")).toBe("понеделник, 28 декември, 21:00");
  });
});

describe("isPast", () => {
  const evening = parseEventDate("31.10, 21:00", "2026-10-26T10:00:00Z");
  it("keeps an event current for a few hours after it starts", () => {
    expect(isPast(evening, new Date("2026-10-31T23:30:00+01:00"))).toBe(false);
  });
  it("marks it past the next morning", () => {
    expect(isPast(evening, new Date("2026-11-01T09:00:00+01:00"))).toBe(true);
  });
  it("never calls an undated event past", () => {
    expect(isPast(null)).toBe(false);
  });
});

describe("skopjeDateKey", () => {
  it("uses Gevgelija's date, not UTC, in winter", () => {
    expect(skopjeDateKey(new Date("2026-11-01T23:30:00Z"))).toBe("2026-11-02");
    expect(skopjeDateKey(new Date("2026-11-01T22:30:00Z"))).toBe("2026-11-01");
  });
  it("uses Gevgelija's date, not UTC, in summer", () => {
    expect(skopjeDateKey(new Date("2026-07-01T22:30:00Z"))).toBe("2026-07-02");
    expect(skopjeDateKey(new Date("2026-07-01T21:30:00Z"))).toBe("2026-07-01");
  });
});

describe("isExpired", () => {
  it("keeps a deal valid through its last day in Gevgelija", () => {
    expect(isExpired("2026-12-31", new Date("2026-12-31T22:59:00Z"))).toBe(false); // 23:59
    expect(isExpired("2026-12-31", new Date("2026-12-31T23:00:00Z"))).toBe(true); // 00:00
  });

  it("never expires a deal without an end date", () => {
    expect(isExpired(null, new Date("2030-01-01T00:00:00Z"))).toBe(false);
  });
});

describe("pastAfter", () => {
  it("is the moment isPast starts to say yes", () => {
    const date = parseEventDate("31.10, 21:00", "2026-08-25T08:18:29Z")!;
    const end = pastAfter(date)!;
    expect(isPast(date, new Date(end))).toBe(false);
    expect(isPast(date, new Date(end + 1))).toBe(true);
    expect(pastAfter(null)).toBeNull();
  });
});

describe("Macedonian day and month names", () => {
  // Same words as Node's own Macedonian dates, which Chrome does not have.
  it("matches the full set for a week and a year", () => {
    const node = (o: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat("mk-MK", { timeZone: "Europe/Skopje", ...o }).format(d);
    for (let i = 0; i < 7; i++) {
      const d = new Date(Date.UTC(2026, 11, 21 + i, 12));
      expect(weekday(d, "mk")).toBe(node({ weekday: "long" }, d));
    }
    for (let m = 0; m < 12; m++) {
      const d = new Date(Date.UTC(2026, m, 15, 12));
      expect(dayMonth(d, "mk")).toBe(`15 ${node({ month: "long" }, d)}`);
    }
  });
});
