"use client";

import type { Locale } from "@/lib/i18n";
import { isExpired, skopjeDateKey, tomorrowKey, weekday } from "@/lib/dates";
import { homeCopy } from "@/lib/home-copy";
import { openNow, skopjeNow, type OpenRule } from "@/lib/hours";
import { ui } from "@/lib/ui";
import { useNow } from "@/lib/use-now";

/** Open or closed at this moment. Until the browser's clock is read it only holds its place. `short`: on a phone ("lg": on an upright tablet too) "до 01:00", so that the name beside it has room. */
export function OpenBadge({ open: rule, lang, className = "", short = false }: { open: OpenRule | null; lang: Locale; className?: string; short?: boolean | "lg" }) {
  const now = useNow();
  if (!rule) return null;
  const shape = `inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${className}`;
  const open = now && openNow(rule, skopjeNow(now));
  if (!open) return <span aria-hidden="true" className={`invisible ${shape}`}>&nbsp;</span>;
  const t = ui(lang);
  const label = open.open ? (open.allDay ? t.openAllDay : open.until ? t.openUntil(open.until) : t.open) : t.closed;
  return (
    <span className={`${open.open ? "bg-open-soft text-open" : "bg-surface-2 text-foreground/70 max-xl:ring-1 max-xl:ring-foreground/10"} ${shape}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${open.open ? "bg-open" : "bg-foreground/40"}`} />
      {short && open.until && !open.allDay ? <><span className={short === "lg" ? "max-lg:hidden" : "max-sm:hidden"}>{label}</span><span className={short === "lg" ? "lg:hidden" : "sm:hidden"}>{homeCopy(lang).until(open.until)}</span></> : label}
    </span>
  );
}

/** The day of an event: "петок", and on a phone and a tablet "денес" or "утре" when it is that close. */
export function DayWord({ date, lang }: { date: Date; lang: Locale }) {
  const now = useNow();
  const day = weekday(date, lang);
  const key = skopjeDateKey(date);
  const near = !now ? null
    : key === skopjeDateKey(now) ? (lang === "mk" ? "денес" : "today")
    : key === tomorrowKey(now) ? (lang === "mk" ? "утре" : "tomorrow")
    : null;
  return near ? <><span className="max-xl:hidden">{day}</span><span className="xl:hidden">{near}</span></> : day;
}

/** `children` only on that day, until `until` (from pastAfter): what is on at a place tonight. */
export function WhileToday({ date, until, children }: { date: Date; until: number | null; children: React.ReactNode }) {
  const now = useNow();
  return now && skopjeDateKey(date) === skopjeDateKey(now) && (until == null || until >= now.getTime()) ? children : null;
}

/** `children` while the deal runs, `after` once its last day has passed. `expired` is what the server saw. */
export function WhileValid({ until, expired = false, children, after = null }: {
  until: string | null;
  expired?: boolean;
  children: React.ReactNode;
  after?: React.ReactNode;
}) {
  const now = useNow();
  return (now ? isExpired(until, now) : expired) ? after : children;
}

/** `children` until the event is over (`until` from pastAfter), `after` from then on. */
export function WhileUpcoming({ until, past = false, children, after = null }: {
  until: number | null;
  past?: boolean;
  children: React.ReactNode;
  after?: React.ReactNode;
}) {
  const now = useNow();
  return (now ? until != null && until < now.getTime() : past) ? after : children;
}
