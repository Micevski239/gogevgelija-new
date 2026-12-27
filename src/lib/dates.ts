/**
 * Event dates. `events.date_time` is free text typed in the dashboard,
 * almost always "DD.MM, HH:MM" or "DD.MM" (e.g. "31.10, 21:00"). It has no
 * year, so the year is inferred from when the row was created: a date more
 * than ~2 months before `created_at` belongs to the following year.
 *
 * Returns null whenever the text can't be resolved to a real date: emitting a
 * made-up date in Event markup is worse than emitting none.
 */
import { TIME_ZONE } from "./hours";

export interface ParsedEventDate {
  /** ISO 8601 with the Europe/Skopje offset, e.g. 2026-10-31T21:00:00+01:00 */
  iso: string;
  /** midnight-safe Date for comparisons */
  date: Date;
  hasTime: boolean;
  /** Last day of an event that runs for several days, e.g. "2027-01-13" and its midnight. */
  endIso?: string;
  end?: Date;
}

/** UTC offset of Europe/Skopje at a given instant, as "+01:00" / "+02:00". */
function skopjeOffset(at: Date): string {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, timeZoneName: "longOffset" })
    .formatToParts(at)
    .find((p) => p.type === "timeZoneName")?.value; // "GMT+01:00"
  const m = name?.match(/GMT([+-]\d{2}:\d{2})/);
  return m ? m[1] : "+01:00";
}

function build(year: number, month: number, day: number, hour: number | null, minute: number | null): ParsedEventDate | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const probe = new Date(Date.UTC(year, month - 1, day, hour ?? 0, minute ?? 0));
  if (probe.getUTCMonth() !== month - 1) return null; // 31.02 etc.
  const offset = skopjeOffset(probe);
  const pad = (n: number) => String(n).padStart(2, "0");
  const datePart = `${year}-${pad(month)}-${pad(day)}`;
  const iso = hour == null ? datePart : `${datePart}T${pad(hour)}:${pad(minute ?? 0)}:00${offset}`;
  return { iso, date: new Date(hour == null ? `${datePart}T00:00:00${offset}` : iso), hasTime: hour != null };
}

/** "12.12 – 27.12" or "16.12.2026 – 13.01.2027": the second date is the last day. */
const RANGE = /^\d{1,2}[./]\d{1,2}(?:[./]\d{2,4})?\.?\s*[–—-]\s*(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?(?![:\d])/;
const DAY = 24 * 60 * 60 * 1000;

function withEnd(start: ParsedEventDate, text: string): ParsedEventDate {
  const m = text.match(RANGE);
  if (!m) return start;
  const startYear = Number(start.iso.slice(0, 4));
  const typed = m[3] ? Number(m[3]) + (m[3].length === 2 ? 2000 : 0) : null;
  let end = build(typed ?? startYear, Number(m[2]), Number(m[1]), null, null);
  if (end && typed == null && end.date < start.date) end = build(startYear + 1, Number(m[2]), Number(m[1]), null, null);
  // "25.12 - 20.10" is far more likely a time than ten months of events.
  if (!end || end.date <= start.date || end.date.getTime() - start.date.getTime() > 120 * DAY) return start;
  return { ...start, endIso: end.iso, end: end.date };
}

export function parseEventDate(text: string, createdAt?: string | null): ParsedEventDate | null {
  const s = text.trim();
  if (!s) return null;

  // times always use ":" here; "." is the date separator ("31.10")
  const time = s.match(/\b(\d{1,2}):(\d{2})\b/);
  const hour = time ? Number(time[1]) : null;
  const minute = time ? Number(time[2]) : null;
  if (hour != null && (hour > 23 || minute! > 59)) return null;

  // ISO first: 2026-10-31
  const iso = s.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (iso) return build(Number(iso[1]), Number(iso[2]), Number(iso[3]), hour, minute);

  // DD.MM[.YYYY] or DD/MM[/YYYY] at the start of the text
  const dm = s.match(/^(?:[^\d,]*,\s*)?(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?(?![:\d])/);
  if (!dm) return null;
  const day = Number(dm[1]);
  const month = Number(dm[2]);
  let year: number;
  if (dm[3]) {
    year = Number(dm[3]);
    if (year < 100) year += 2000;
  } else {
    const created = createdAt ? new Date(createdAt) : new Date();
    year = created.getUTCFullYear();
    const candidate = Date.UTC(year, month - 1, day);
    const twoMonths = 62 * 24 * 60 * 60 * 1000;
    if (candidate < created.getTime() - twoMonths) year += 1;
  }
  const start = build(year, month, day, hour, minute);
  return start && withEnd(start, s);
}

/** When an event is over: 6 hours after its start, at the end of its day, or at the end of its last day. null = no known date. */
export function pastAfter(parsed: ParsedEventDate | null): number | null {
  if (parsed?.end) return parsed.end.getTime() + DAY;
  return parsed ? parsed.date.getTime() + (parsed.hasTime ? 6 : 24) * 60 * 60 * 1000 : null;
}

/** True when the event's day has fully passed in Gevgelija. */
export function isPast(parsed: ParsedEventDate | null, now = new Date()): boolean {
  const end = pastAfter(parsed);
  return end != null && end < now.getTime();
}

// Chrome ships without Macedonian dates and would answer in English, so the names are written here.
const MK_DAYS: Record<string, string> = { Monday: "понеделник", Tuesday: "вторник", Wednesday: "среда", Thursday: "четврток", Friday: "петок", Saturday: "сабота", Sunday: "недела" };
const MK_MONTHS: Record<string, string> = { January: "јануари", February: "февруари", March: "март", April: "април", May: "мај", June: "јуни", July: "јули", August: "август", September: "септември", October: "октомври", November: "ноември", December: "декември" };

/** Events have no Greek pages, so there are no Greek day and month names here: Greek reads as English. */
type Lang = "en" | "mk" | "el";

function dayParts(at: Date, lang: Lang) {
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...o }).format(at);
  const [weekday, day, month] = [f({ weekday: "long" }), f({ day: "numeric" }), f({ month: "long" })];
  return lang === "mk" ? { weekday: MK_DAYS[weekday], day, month: MK_MONTHS[month] } : { weekday, day, month };
}

/** "28 декември" */
export function dayMonth(at: Date, lang: Lang): string {
  const d = dayParts(at, lang);
  return `${d.day} ${d.month}`;
}

/** "понеделник" */
export function weekday(at: Date, lang: Lang): string {
  return dayParts(at, lang).weekday;
}

/** "21:00", or null when only the day is known. */
export function eventTime(parsed: ParsedEventDate): string | null {
  return parsed.hasTime ? parsed.iso.slice(11, 16) : null;
}

/** The whole date in words: "понеделник, 28 декември, 21:00", or "12 - 27 декември" for several days. */
export function eventWhen(parsed: ParsedEventDate, lang: Lang): string {
  if (parsed.end) {
    const [a, b] = [dayParts(parsed.date, lang), dayParts(parsed.end, lang)];
    return a.month === b.month ? `${a.day} - ${b.day} ${b.month}` : `${a.day} ${a.month} - ${b.day} ${b.month}`;
  }
  return [weekday(parsed.date, lang), dayMonth(parsed.date, lang), eventTime(parsed)].filter(Boolean).join(", ");
}

/** "YYYY-MM-DD" for an instant, in Gevgelija time. */
export function skopjeDateKey(at: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(at);
}

/** The day after `now` in Gevgelija; not "24 hours later", which on the two days the clock changes is another day. */
export function tomorrowKey(now: Date = new Date()): string {
  return skopjeDateKey(new Date(Date.parse(`${skopjeDateKey(now)}T12:00:00Z`) + DAY));
}

/** True from the midnight after `validUntil` ("YYYY-MM-DD") in Gevgelija; no date means no end. */
export function isExpired(validUntil: string | null, now: Date = new Date()): boolean {
  return Boolean(validUntil) && validUntil! < skopjeDateKey(now);
}
