/**
 * Helpers for guide pages (blog posts). No database changes: a guide section whose
 * title is a question is treated as an FAQ entry, and its text is already on the page.
 */
import { skopjeDateKey } from "./dates";

export interface GuideSection {
  title: string;
  content: string;
}

/** True when a section title is a question: it ends in ?, ; (the Greek question mark) or the full-width ？. */
export function isQuestionTitle(title: string): boolean {
  return /[?;？]$/.test(title.trim());
}

/** Sections with a question as the title and a non-empty answer, as FAQ pairs. */
export function sectionFaqs(sections: GuideSection[]): { q: string; a: string }[] {
  return sections
    .map((s) => ({ q: s.title.trim(), a: s.content.replace(/\s+/g, " ").trim() }))
    .filter((f) => isQuestionTitle(f.q) && f.a.length > 0);
}

/** True when the post was changed on a later calendar day (Europe/Skopje) than it was published. */
export function wasUpdated(createdAt: string, updatedAt: string | null): boolean {
  if (!updatedAt) return false;
  const day = (iso: string) => skopjeDateKey(new Date(iso));
  return day(updatedAt) > day(createdAt);
}
