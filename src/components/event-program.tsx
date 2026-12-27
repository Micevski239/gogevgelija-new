"use client";

import type { Locale } from "@/lib/i18n";
import type { EventCard } from "@/lib/content";
import { dayMonth, isPast, skopjeDateKey, tomorrowKey, weekday } from "@/lib/dates";
import { useNow } from "@/lib/use-now";
import { SectionHeading } from "./blocks";
import { EventRow, EventTile, TileGrid } from "./tiles";

/** One day (or a named group): its name on the left, its events on the right; the name on top on a phone and an upright tablet. */
function Group({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-1 border-t border-border py-4 lg:grid-cols-[200px_minmax(0,1fr)]">
      <h3 className="pt-3 text-lg font-bold leading-snug first-letter:uppercase max-lg:pt-1">{title}{sub && <span className="block text-base font-medium text-muted max-lg:ml-2 max-lg:inline">{sub}</span>}</h3>
      <ul className="grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3 min-[1800px]:grid-cols-4">{children}</ul>
    </section>
  );
}

/**
 * What is on, day by day. Today's events come first as posters, then one row per day, then the programs that run for
 * several days. The browser's own clock decides what "today" is; `builtAt` is only for the first render of the cached page.
 */
export default function EventProgram({ events, builtAt, lang }: { events: EventCard[]; builtAt: Date; lang: Locale }) {
  const mk = lang === "mk";
  const now = useNow() ?? builtAt;
  const today = skopjeDateKey(now);
  const tomorrow = tomorrowKey(now);
  const current = events.filter((e) => !isPast(e.date, now));
  const key = (e: EventCard) => (e.date ? skopjeDateKey(e.date.date) : "");
  const single = current.filter((e) => e.date && !e.date.end);
  const tonight = single.filter((e) => key(e) <= today);
  const later = single.filter((e) => key(e) > today);
  // What is already on first, by its last day; the rest by its first.
  const long = current.filter((e) => e.date?.end).sort((a, b) => Number(b.running) - Number(a.running) || (a.running ? a.date!.end!.getTime() - b.date!.end!.getTime() : 0));
  const undated = current.filter((e) => !e.date);
  const days = [...new Set(later.map(key))];
  const rows = (list: EventCard[]) => list.map((e) => <li key={e.id}><EventRow event={e} lang={lang} /></li>);

  return (
    <div className="flex flex-col gap-14 md:gap-20 md:max-xl:gap-24">
      {tonight.length > 0 && (
        <section className="flex flex-col gap-5 md:gap-10">
          <SectionHeading title={mk ? "Денес" : "Today"} subtitle={`${weekday(now, lang)}, ${dayMonth(now, lang)}`} />
          <TileGrid count={tonight.length}>{tonight.map((e) => <li key={e.id}><EventTile event={e} lang={lang} poster dated={false} late={key(e) < today} /></li>)}</TileGrid>
        </section>
      )}
      {(days.length > 0 || long.length > 0 || undated.length > 0) && (
        <section className="flex flex-col gap-5 md:gap-10">
          <SectionHeading title={tonight.length > 0 ? (mk ? "Следните денови" : "The next days") : (mk ? "Претстојни настани" : "Upcoming events")} />
          <div className="border-b border-border">
            {days.map((d) => {
              const list = later.filter((e) => key(e) === d);
              const date = list[0].date!.date;
              return d === tomorrow
                ? <Group key={d} title={mk ? "Утре" : "Tomorrow"} sub={`${weekday(date, lang)}, ${dayMonth(date, lang)}`}>{rows(list)}</Group>
                : <Group key={d} title={weekday(date, lang)} sub={dayMonth(date, lang)}>{rows(list)}</Group>;
            })}
            {long.length > 0 && <Group title={mk ? "Повеќе денови" : "Several days"}>{rows(long)}</Group>}
            {undated.length > 0 && <Group title={mk ? "Без датум" : "No date yet"}>{rows(undated)}</Group>}
          </div>
        </section>
      )}
    </div>
  );
}
