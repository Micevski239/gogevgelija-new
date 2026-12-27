"use client";

import type { Locale } from "@/lib/i18n";
import { homeCopy } from "@/lib/home-copy";
import { dayLabel, isAllDay, nextOpening, openState, opensText, skopjeNow, type OpenRule, type WeekHours } from "@/lib/hours";
import { ui } from "@/lib/ui";
import { useNow } from "@/lib/use-now";

/**
 * Beside the open badge on a phone: today's hours, or when a closed place opens again. Nothing until the browser's clock is
 * read, and nothing where the status set by hand (`open.manual`) says something else than the hours.
 */
export function TodayHours({ hours, open, lang }: { hours: WeekHours; open: OpenRule | null; lang: Locale }) {
  const now = useNow();
  if (!now) return null;
  const at = skopjeNow(now);
  const byHours = openState(hours, at)!;
  if (open?.manual != null && open.manual !== byHours.open) return null;
  // Still open from last night: the badge says until when, and the new day's hours beside it would say something else.
  if (open && byHours.open && byHours.until !== byHours.today!.closes) return null;
  const word = { mk: { closed: "Денес затворено", today: "Денес" }, en: { closed: "Closed today", today: "Today" }, el: { closed: "Κλειστά σήμερα", today: "Σήμερα" } }[lang];
  const next = open && open.manual == null && !byHours.open ? nextOpening(hours, at) : null;
  const today = byHours.today!;
  return (
    <span className="text-base font-medium tabular-nums">
      {next ? opensText(next, lang)
        : today.closed ? word.closed
        : <><span className="font-normal text-muted">{word.today}</span> {byHours.allDay ? homeCopy(lang).allDay : `${today.opens} - ${today.closes}`}</>}
    </span>
  );
}

/** The week's opening hours, Monday first; today's row is highlighted. */
export default function HoursTable({ hours, lang }: { hours: WeekHours; lang: Locale }) {
  const t = ui(lang);
  const now = useNow();
  const today = now && skopjeNow(now).day;
  return (
    <table className="-mx-3 w-[calc(100%+1.5rem)] border-separate border-spacing-0 text-base tabular-nums">
      <caption className="sr-only">{t.hours}</caption>
      <tbody>
        {hours.map((d) => {
          const isToday = d.day === today;
          const cell = `px-3 py-2 lg:max-xl:py-1 ${isToday ? "bg-accent-soft text-accent-strong" : "border-b border-border"}`;
          return (
            <tr key={d.day} className={`${isToday ? "font-bold" : ""} [&:last-child>*]:border-b-0`}>
              <th scope="row" className={`${cell} text-left ${isToday ? "rounded-l-thumb" : "font-medium text-muted"}`}>
                {dayLabel(d.day, lang)}{isToday ? ` (${t.today})` : ""}
              </th>
              <td className={`${cell} text-right ${isToday ? "rounded-r-thumb" : d.closed ? "text-muted" : "font-medium"}`}>
                {d.closed ? t.closed : isAllDay(d) ? homeCopy(lang).allDay : `${d.opens} - ${d.closes}`}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
