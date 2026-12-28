/**
 * The Valentine's Day page: one permanent address that is filled again every February from the events and deals the
 * venues publish. The places under them (dinner, gifts, a night's stay) come from the guide itself, so the page is
 * useful before the first venue has published anything. Nothing here is typed by hand.
 */
import type { EventCard } from "./content";
import { skopjeDateKey } from "./dates";

/** Locale-relative path of the page; it never changes, so links and search results stay good from year to year. */
export const VALENTINE_PATH = "/nastani/den-na-vljubenite-gevgelija";

/** Through this day of February the page is still about the day that has just passed. */
const LAST_FEBRUARY_DAY = 20;
/** How long before the day the events page starts to lead here: people plan the evening weeks ahead. */
const WEEKS_AHEAD = 8;

/** The year of the 14 February the page is about: the coming one, and for a few days the one that has just passed. */
export function valentineYear(now: Date = new Date()): number {
  const [year, month, day] = skopjeDateKey(now).split("-").map(Number);
  return month === 1 || (month === 2 && day <= LAST_FEBRUARY_DAY) ? year : year + 1;
}

/** True from eight weeks before 14 February through the day itself, in Gevgelija time. */
export function inValentineSeason(now: Date = new Date()): boolean {
  const [year, month, day] = skopjeDateKey(now).split("-").map(Number);
  const days = (Date.UTC(valentineYear(now), 1, 14) - Date.UTC(year, month - 1, day)) / 86_400_000;
  return days >= 0 && days <= WEEKS_AHEAD * 7;
}

/** A title that names the day, in either language. 14 February is also St Trifun, the day of the winegrowers. */
export function isValentineTitle(title: string): boolean {
  return /вљубен|валент|valentin|трифун|trifun/iu.test(title);
}

export interface ValentineProgram {
  year: number;
  /** One-evening events on 14 February, and those of the week before it that name the day in their title. */
  day: EventCard[];
  /** Programs of several days that are on during 14 February. */
  season: EventCard[];
}

const start = (e: EventCard) => e.date!.date.getTime();
const dayKey = (e: EventCard) => skopjeDateKey(e.date!.date);

/** What the published events say about one 14 February. Events without a date that can be read are left out. */
export function valentineProgram(events: EventCard[], year: number): ValentineProgram {
  const key = `${year}-02-14`;
  const weekBefore = `${year}-02-07`;
  const dated = events.filter((e) => e.date).sort((a, b) => start(a) - start(b));
  return {
    year,
    day: dated.filter((e) => !e.date!.end && (dayKey(e) === key || (dayKey(e) >= weekBefore && dayKey(e) < key && isValentineTitle(e.title)))),
    season: dated.filter((e) => e.date!.end && dayKey(e) <= key && skopjeDateKey(e.date!.end!) >= key),
  };
}

/** True for an event that the Valentine's Day page lists now, so its own page can lead back there. */
export function inValentineProgram(event: EventCard, now: Date = new Date()): boolean {
  const p = valentineProgram([event], valentineYear(now));
  return p.day.length + p.season.length > 0;
}

/** A place that sells flowers or gifts, by the tags it carries in either language. */
export function sellsGifts(tags: string[]): boolean {
  return tags.some((t) => /подаро|цвеќ|gift|flower/iu.test(t));
}
