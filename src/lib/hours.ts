/**
 * Working hours: parsing, "open now" and schema.org openingHoursSpecification.
 *
 * `listings.working_hours_en` is a day-name → "HH:MM-HH:MM" object
 * ("closed" for a closed day, "24:00" / "00:00" as an end means midnight,
 * an end earlier than the start means the range runs past midnight).
 * Same rules as app/src/lib/openStatus.ts, always in Europe/Skopje time.
 *
 * Pages are cached for hours, so anything that depends on the current time is
 * worked out in the browser (components/live-status.tsx), never while the page is made.
 */

export const TIME_ZONE = "Europe/Skopje";

// Monday-first, matching how hours are shown on the page.
export const WEEK = [
  { key: "monday", schema: "Monday", en: "Monday", mk: "Понеделник", el: "Δευτέρα", elOn: "τη Δευτέρα", aliases: ["monday", "mon", "понеделник"] },
  { key: "tuesday", schema: "Tuesday", en: "Tuesday", mk: "Вторник", el: "Τρίτη", elOn: "την Τρίτη", aliases: ["tuesday", "tue", "вторник"] },
  { key: "wednesday", schema: "Wednesday", en: "Wednesday", mk: "Среда", el: "Τετάρτη", elOn: "την Τετάρτη", aliases: ["wednesday", "wed", "среда"] },
  { key: "thursday", schema: "Thursday", en: "Thursday", mk: "Четврток", el: "Πέμπτη", elOn: "την Πέμπτη", aliases: ["thursday", "thu", "четврток"] },
  { key: "friday", schema: "Friday", en: "Friday", mk: "Петок", el: "Παρασκευή", elOn: "την Παρασκευή", aliases: ["friday", "fri", "петок"] },
  { key: "saturday", schema: "Saturday", en: "Saturday", mk: "Сабота", el: "Σάββατο", elOn: "το Σάββατο", aliases: ["saturday", "sat", "сабота"] },
  { key: "sunday", schema: "Sunday", en: "Sunday", mk: "Недела", el: "Κυριακή", elOn: "την Κυριακή", aliases: ["sunday", "sun", "недела"] },
] as const;

export type DayKey = (typeof WEEK)[number]["key"];

export interface DayHours {
  day: DayKey;
  closed: boolean;
  /** "HH:MM", normalized */
  opens: string | null;
  closes: string | null;
}

export type WeekHours = DayHours[];

const CLOSED_WORDS = ["closed", "затворено"];

function toMinutes(s: string): number | null {
  const m = s.trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 24 || min > 59) return null;
  return h * 60 + min;
}

function fmt(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Parse the raw jsonb into a full Monday→Sunday week, or null when no hours are set. */
export function parseWorkingHours(raw: unknown): WeekHours | null {
  let obj = raw;
  // unwrap the legacy nested shape { working_hours: {...} }
  if (obj && typeof obj === "object" && "working_hours" in obj && typeof (obj as Record<string, unknown>).working_hours === "object") {
    obj = (obj as Record<string, unknown>).working_hours;
  }
  if (!obj || typeof obj !== "object") return null;
  const lower: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (typeof v === "string") lower[k.toLowerCase().trim()] = v.trim();
  }
  if (Object.keys(lower).length === 0) return null;

  return WEEK.map((d) => {
    const value = d.aliases.map((a) => lower[a]).find(Boolean);
    if (!value || CLOSED_WORDS.includes(value.toLowerCase())) {
      return { day: d.key, closed: true, opens: null, closes: null };
    }
    const parts = value.split(/\s*[-–—]\s*/);
    const start = parts.length === 2 ? toMinutes(parts[0]) : null;
    const end = parts.length === 2 ? toMinutes(parts[1]) : null;
    if (start == null || end == null) return { day: d.key, closed: true, opens: null, closes: null };
    // "00:00-23:59" is how some write that they never close.
    if (start === 0 && end === 24 * 60 - 1) return { day: d.key, closed: false, opens: "00:00", closes: "00:00" };
    return { day: d.key, closed: false, opens: fmt(start), closes: fmt(end) };
  });
}

/** Current weekday key and minutes-since-midnight in Gevgelija. */
export function skopjeNow(date = new Date()): { day: DayKey; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = get("weekday").toLowerCase() as DayKey;
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

function dayIndex(day: DayKey): number {
  return WEEK.findIndex((d) => d.key === day);
}

/** [start, end) in minutes for a day; end may exceed 1440 for ranges past midnight. */
function span(d: DayHours): [number, number] | null {
  if (d.closed || !d.opens || !d.closes) return null;
  const start = toMinutes(d.opens)!;
  let end = toMinutes(d.closes)!;
  if (end <= start) end += 24 * 60; // "00:00"/"24:00" or past midnight
  return [start, end];
}

export interface OpenState {
  open: boolean;
  /** "HH:MM" the current opening ends, when open */
  until: string | null;
  /** today's hours, for display */
  today: DayHours | null;
  /** open around the clock today */
  allDay: boolean;
}

export function openState(week: WeekHours | null, now = skopjeNow()): OpenState | null {
  if (!week) return null;
  const i = dayIndex(now.day);
  const today = week[i];
  const yesterday = week[(i + 6) % 7];

  const t = span(today);
  if (t && now.minutes >= t[0] && now.minutes < t[1]) {
    return { open: true, until: fmt(t[1] % (24 * 60)), today, allDay: t[0] === 0 && t[1] >= 24 * 60 };
  }
  const y = span(yesterday);
  if (y && y[1] > 24 * 60 && now.minutes < y[1] - 24 * 60) {
    return { open: true, until: fmt(y[1] - 24 * 60), today, allDay: false };
  }
  return { open: false, until: null, today, allDay: false };
}

/** Open around the clock that day. */
export const isAllDay = (d: DayHours): boolean => d.opens === "00:00" && d.closes === "00:00";

/** What decides "open now" for a place: a status set by hand, or its hours. */
export interface OpenRule {
  manual: boolean | null;
  hours: WeekHours | null;
}

/** null when the place shows no open/closed status. */
export function openNow(rule: OpenRule | null, now = skopjeNow()): OpenState | null {
  if (!rule) return null;
  if (rule.manual != null) return { open: rule.manual, until: null, today: null, allDay: false };
  return openState(rule.hours, now);
}

/** When a closed place opens next: the hour, and how many days from now (0 is later today). null when its hours do not say. */
export function nextOpening(week: WeekHours | null, now = skopjeNow()): { inDays: number; day: DayKey; opens: string } | null {
  if (!week) return null;
  const today = dayIndex(now.day);
  for (let inDays = 0; inDays <= 7; inDays++) {
    const d = week[(today + inDays) % 7];
    const s = span(d);
    if (s && (inDays > 0 || s[0] > now.minutes)) return { inDays, day: d.day, opens: d.opens! };
  }
  return null;
}

/** Minutes past the start of the day when the opening ends, today's or last night's that still runs (for sorting by "open latest"). */
export function closingMinutes(week: WeekHours | null, now = skopjeNow()): number {
  if (!week) return -1;
  const i = dayIndex(now.day);
  const last = span(week[(i + 6) % 7]);
  if (last && last[1] - 24 * 60 > now.minutes) return last[1];
  const s = span(week[i]);
  return s ? s[1] : -1;
}

/** Days grouped by identical hours, for schema.org. */
export function openingHoursSpecification(week: WeekHours | null) {
  if (!week) return undefined;
  const groups = new Map<string, string[]>();
  for (const d of week) {
    if (d.closed || !d.opens || !d.closes) continue;
    const key = `${d.opens}|${d.closes}`;
    const schemaDay = WEEK.find((w) => w.key === d.day)!.schema;
    groups.set(key, [...(groups.get(key) ?? []), schemaDay]);
  }
  if (groups.size === 0) return undefined;
  return [...groups.entries()].map(([key, days]) => {
    const [opens, closes] = key.split("|");
    return {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: days.map((d) => `https://schema.org/${d}`),
      opens,
      // schema.org reads a closing time earlier than the opening as "past midnight";
      // midnight itself is written 23:59 so it is never read as the start of the day.
      closes: closes === "00:00" ? "23:59" : closes,
    };
  });
}

export function dayLabel(day: DayKey, lang: "en" | "mk" | "el"): string {
  return WEEK.find((d) => d.key === day)![lang];
}

/** "Отвора утре во 08:00" */
export function opensText(next: { inDays: number; day: DayKey; opens: string }, lang: "en" | "mk" | "el"): string {
  // Greek: "στη 01:30" for one o'clock, "στις" for every other hour; the day takes its own article ("το Σάββατο").
  if (lang === "el") return `Ανοίγει ${next.inDays === 0 ? "σήμερα" : next.inDays === 1 ? "αύριο" : WEEK.find((d) => d.key === next.day)!.elOn} ${/^0?1:/.test(next.opens) ? "στη" : "στις"} ${next.opens}`;
  if (lang === "en") return `Opens ${next.inDays === 0 ? "today" : next.inDays === 1 ? "tomorrow" : `on ${dayLabel(next.day, lang)}`} at ${next.opens}`;
  return `Отвора ${next.inDays === 0 ? "денес" : next.inDays === 1 ? "утре" : `во ${dayLabel(next.day, lang).toLowerCase()}`} во ${next.opens}`;
}
