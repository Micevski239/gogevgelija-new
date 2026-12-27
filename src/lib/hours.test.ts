import { describe, expect, it } from "vitest";
import { closingMinutes, isAllDay, nextOpening, openNow, openState, openingHoursSpecification, parseWorkingHours, skopjeNow } from "./hours";

// Real shapes from listings.working_hours_en.
const ALBATROS = { friday: "13:00-20:00", monday: "01:00-20:00", sunday: "closed", tuesday: "13:00-20:00", saturday: "13:00-20:00", thursday: "13:00-20:00", wednesday: "13:00-20:00" };
const LATE_BAR = { monday: "08:00-24:00", tuesday: "08:00-24:00", wednesday: "08:00-24:00", thursday: "08:00-24:00", friday: "08:00-01:00", saturday: "08:00-01:00", sunday: "08:00-24:00" };

describe("parseWorkingHours", () => {
  it("returns a full Monday-first week", () => {
    const week = parseWorkingHours(ALBATROS)!;
    expect(week.map((d) => d.day)).toEqual(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]);
    expect(week[0]).toEqual({ day: "monday", closed: false, opens: "01:00", closes: "20:00" });
    expect(week[6]).toEqual({ day: "sunday", closed: true, opens: null, closes: null });
  });

  it("reads 24:00 as midnight", () => {
    expect(parseWorkingHours(LATE_BAR)![0].closes).toBe("00:00");
  });

  it("accepts Macedonian day names, en dashes and the legacy nested shape", () => {
    const week = parseWorkingHours({ working_hours: { понеделник: "09:00 – 17:00", вторник: "затворено" } })!;
    expect(week[0]).toMatchObject({ closed: false, opens: "09:00", closes: "17:00" });
    expect(week[1].closed).toBe(true);
    expect(week[2].closed).toBe(true); // missing day = closed
  });

  it("returns null when there are no hours at all", () => {
    expect(parseWorkingHours({})).toBeNull();
    expect(parseWorkingHours(null)).toBeNull();
    expect(parseWorkingHours("08:00-20:00")).toBeNull();
  });

  it("treats unreadable values as closed rather than guessing", () => {
    expect(parseWorkingHours({ monday: "by appointment" })![0].closed).toBe(true);
  });
});

describe("openState", () => {
  const week = parseWorkingHours(LATE_BAR)!;

  it("is open inside the day's hours", () => {
    expect(openState(week, { day: "tuesday", minutes: 12 * 60 })).toMatchObject({ open: true, until: "00:00" });
  });

  it("stays open past midnight on the previous day's hours", () => {
    // Friday 08:00-01:00, so Saturday 00:30 is still Friday night.
    expect(openState(week, { day: "saturday", minutes: 30 })).toMatchObject({ open: true, until: "01:00" });
  });

  it("is closed before opening and after a midnight close", () => {
    expect(openState(week, { day: "tuesday", minutes: 7 * 60 })!.open).toBe(false);
    // Monday closes at midnight, so Tuesday 00:30 is closed.
    expect(openState(week, { day: "tuesday", minutes: 30 })!.open).toBe(false);
  });

  it("is closed on a closed day", () => {
    expect(openState(parseWorkingHours(ALBATROS), { day: "sunday", minutes: 15 * 60 })!.open).toBe(false);
  });

  it("flags round-the-clock opening", () => {
    const allDay = parseWorkingHours({ monday: "00:00-24:00" });
    expect(openState(allDay, { day: "monday", minutes: 3 * 60 })).toMatchObject({ open: true, allDay: true });
  });

  it("returns null without hours", () => {
    expect(openState(null)).toBeNull();
  });
});

describe("nextOpening", () => {
  const week = parseWorkingHours(ALBATROS)!;

  it("is later today before the place opens", () => {
    expect(nextOpening(week, { day: "friday", minutes: 11 * 60 })).toEqual({ inDays: 0, day: "friday", opens: "13:00" });
  });

  it("is the next working day after closing, over a closed day too", () => {
    expect(nextOpening(week, { day: "friday", minutes: 21 * 60 })).toEqual({ inDays: 1, day: "saturday", opens: "13:00" });
    expect(nextOpening(week, { day: "saturday", minutes: 21 * 60 })).toEqual({ inDays: 2, day: "monday", opens: "01:00" });
  });

  it("finds the same day next week when it is the only one", () => {
    const once = parseWorkingHours({ friday: "10:00-12:00" })!;
    expect(nextOpening(once, { day: "friday", minutes: 13 * 60 })).toEqual({ inDays: 7, day: "friday", opens: "10:00" });
  });

  it("has no answer without hours", () => {
    expect(nextOpening(null)).toBeNull();
    expect(nextOpening(parseWorkingHours({ monday: "closed" }))).toBeNull();
  });
});

describe("open around the clock", () => {
  it("reads 00:00-24:00 and 00:00-23:59 the same way", () => {
    for (const text of ["00:00 - 24:00", "00:00-23:59"]) {
      const week = parseWorkingHours({ friday: text })!;
      expect(isAllDay(week[4])).toBe(true);
      expect(openState(week, { day: "friday", minutes: 23 * 60 + 59 })).toMatchObject({ open: true, allDay: true });
    }
    expect(isAllDay(parseWorkingHours({ friday: "closed" })![4])).toBe(false);
  });
});

describe("closingMinutes", () => {
  it("counts a past-midnight close as later than any same-day close", () => {
    const week = parseWorkingHours(LATE_BAR)!;
    expect(closingMinutes(week, { day: "friday", minutes: 0 })).toBe(25 * 60);
    expect(closingMinutes(week, { day: "monday", minutes: 0 })).toBe(24 * 60);
  });

  it("after midnight counts the evening that still runs, also when the new day is closed", () => {
    const week = parseWorkingHours({ saturday: "06:00-02:00", sunday: "closed" })!;
    expect(closingMinutes(week, { day: "sunday", minutes: 30 })).toBe(26 * 60);
    expect(closingMinutes(week, { day: "sunday", minutes: 3 * 60 })).toBe(-1);
  });
});

describe("openingHoursSpecification", () => {
  it("groups days with the same hours and skips closed days", () => {
    const spec = openingHoursSpecification(parseWorkingHours(ALBATROS))!;
    expect(spec).toHaveLength(2);
    expect(spec.find((s) => s.opens === "13:00")!.dayOfWeek).toHaveLength(5);
    expect(spec.flatMap((s) => s.dayOfWeek)).not.toContain("https://schema.org/Sunday");
  });

  it("writes a midnight close as 23:59 so it isn't read as the start of the day", () => {
    const spec = openingHoursSpecification(parseWorkingHours(LATE_BAR))!;
    expect(spec.find((s) => s.closes === "23:59")).toBeDefined();
    expect(spec.find((s) => s.closes === "01:00")!.dayOfWeek).toEqual(["https://schema.org/Friday", "https://schema.org/Saturday"]);
  });
});

describe("openNow", () => {
  const hours = parseWorkingHours(LATE_BAR)!;
  // Wednesday 23 Dec 2026, winter time (UTC+1)
  const at = (utc: string) => skopjeNow(new Date(utc));

  it("follows the clock it is given, not the moment the page was made", () => {
    const rule = { manual: null, hours };
    expect(openNow(rule, at("2026-12-23T10:00:00Z"))).toMatchObject({ open: true, until: "00:00" });
    expect(openNow(rule, at("2026-12-24T02:00:00Z"))).toMatchObject({ open: false });
  });

  it("lets a status set by hand win over the hours", () => {
    expect(openNow({ manual: false, hours: null }, at("2026-12-23T10:00:00Z"))).toMatchObject({ open: false, until: null });
    expect(openNow({ manual: true, hours: null }, at("2026-12-24T02:00:00Z"))).toMatchObject({ open: true, until: null });
  });

  it("has no answer for a place that shows no status", () => {
    expect(openNow(null)).toBeNull();
  });
});
