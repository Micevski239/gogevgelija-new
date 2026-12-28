import { getEventBySlug, type EventCard } from "./content";
import type { FullLocale } from "./i18n";
import { clip } from "./seo";

/**
 * What a venue wrote about its evening, as one short text: who plays, what the price covers, where to book.
 * The venue is named as on the event itself. Used by the pages that gather the evenings of one holiday.
 */
export async function eventOffers(events: EventCard[], lang: FullLocale): Promise<{ title: string; text: string }[]> {
  const details = await Promise.all(events.map((e) => getEventBySlug(e.slug, lang)));
  const items = details.flatMap((d) => {
    const text = d?.description.split(/\n+/).map((s) => s.trim()).filter(Boolean).join(" ");
    return d && text ? [{ venue: d.location.trim() || d.venues[0]?.title || "", event: d.title, text: clip(text, 420) }] : [];
  });
  // Two evenings at one venue are told apart by the name of the evening.
  const twice = (venue: string) => items.filter((i) => i.venue === venue).length > 1;
  return items.map((i) => ({ title: !i.venue || twice(i.venue) ? i.event : i.venue, text: i.text }));
}
