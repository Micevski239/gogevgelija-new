/**
 * The New Year page: one permanent address that is filled again every December from the events and deals the
 * venues publish. Nothing here is typed by hand; a year with no published program shows that plainly.
 */
import type { EventCard } from "./content";
import { skopjeDateKey } from "./dates";

/** Locale-relative path of the page; it never changes, so links and search results stay good from year to year. */
export const NEW_YEAR_PATH = "/nastani/docek-nova-godina-gevgelija";

/** Through this day of January the page is still about the year that has just begun (its first evenings are on it). */
const LAST_JANUARY_DAY = 10;

/** The New Year the page is about: the coming one, and in the first days of January the one that has just begun. */
export function newYearOf(now: Date = new Date()): number {
  const [year, month, day] = skopjeDateKey(now).split("-").map(Number);
  return month === 1 && day <= LAST_JANUARY_DAY ? year : year + 1;
}

export interface NewYearProgram {
  year: number;
  /** One-evening events on 31 December, by the hour they start. */
  eve: EventCard[];
  /** One-evening events on 1 and 2 January. */
  after: EventCard[];
  /** Programs of several days that are on during the night of 31 December. */
  season: EventCard[];
}

const start = (e: EventCard) => e.date!.date.getTime();
const dayKey = (e: EventCard) => skopjeDateKey(e.date!.date);

/** What the published events say about one New Year. Events without a date that can be read are left out. */
export function newYearProgram(events: EventCard[], year: number): NewYearProgram {
  const eveKey = `${year - 1}-12-31`;
  const afterKeys = [`${year}-01-01`, `${year}-01-02`];
  const dated = events.filter((e) => e.date).sort((a, b) => start(a) - start(b));
  const single = dated.filter((e) => !e.date!.end);
  return {
    year,
    eve: single.filter((e) => dayKey(e) === eveKey),
    after: single.filter((e) => afterKeys.includes(dayKey(e))),
    season: dated.filter((e) => e.date!.end && dayKey(e) <= eveKey && skopjeDateKey(e.date!.end!) >= eveKey),
  };
}

/** True for an event that the New Year page lists now, so its own page can lead back there. */
export function inNewYearProgram(event: EventCard, now: Date = new Date()): boolean {
  const p = newYearProgram([event], newYearOf(now));
  return p.eve.length + p.after.length + p.season.length > 0;
}

/** A deal that names the New Year in its title, in either language. */
export function isNewYearDeal(title: string): boolean {
  return /нова\s+година|новогодиш|new\s+year/iu.test(title);
}

/** The venues of a list of events, each once, in the order they first appear. */
export function venuesOf(events: EventCard[]): string[] {
  return [...new Set(events.map((e) => e.location.trim()).filter(Boolean))];
}
