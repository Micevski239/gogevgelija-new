import { describe, expect, it } from "vitest";
import { isQuestionTitle, sectionFaqs, wasUpdated } from "./guide";

describe("sectionFaqs", () => {
  it("keeps only sections whose title is a question and that have an answer", () => {
    const faqs = sectionFaqs([
      { title: "Пари и плаќања", content: "Денар." },
      { title: "Дали треба зелен картон? ", content: "Да,\n\nсе купува однапред." },
      { title: "Работи ли преминот 24 часа?", content: "  " },
    ]);
    expect(faqs).toEqual([{ q: "Дали треба зелен картон?", a: "Да, се купува однапред." }]);
  });

  it("reads a question by its last non-space character: ?, ; or the full-width ？", () => {
    const title = (t: string) => sectionFaqs([{ title: t, content: "Да." }]).length === 1;
    expect(title("Дали е отворено? ")).toBe(true);
    expect(title("Is it open?")).toBe(true);
    expect(title("Πού είναι;")).toBe(true);
    expect(title("营业吗？")).toBe(true);
    expect(title("Пари и плаќања")).toBe(false);
    expect(title("Што е ова? Ништо.")).toBe(false);
  });

  it("accepts the Greek question mark", () => {
    expect(sectionFaqs([{ title: "Πού είναι τα σύνορα;", content: "Στη Γευγελή." }])).toHaveLength(1);
  });
});

describe("isQuestionTitle", () => {
  it("matches ?, ; and ？ at the end, ignoring trailing spaces", () => {
    expect(isQuestionTitle("Дали е отворено? ")).toBe(true);
    expect(isQuestionTitle("Is it open?")).toBe(true);
    expect(isQuestionTitle("Πού είναι;")).toBe(true);
    expect(isQuestionTitle("营业吗？")).toBe(true);
    expect(isQuestionTitle("Пари и плаќања")).toBe(false);
    expect(isQuestionTitle("Што е ова? Ништо.")).toBe(false);
  });
});

describe("wasUpdated", () => {
  it("is false without an update or for a same-day edit", () => {
    expect(wasUpdated("2026-11-01T10:00:00Z", null)).toBe(false);
    expect(wasUpdated("2026-11-01T10:00:00Z", "2026-11-01T18:00:00Z")).toBe(false);
  });

  it("is true for a later day and uses Skopje time", () => {
    expect(wasUpdated("2026-11-01T10:00:00Z", "2026-11-05T09:00:00Z")).toBe(true);
    // 23:30 UTC on 1 Nov is already 2 Nov in Skopje.
    expect(wasUpdated("2026-11-01T10:00:00Z", "2026-11-01T23:30:00Z")).toBe(true);
  });
});
