/** What people come for first, before the size of a category. */
const WANTED = ["food", "cafe-bar", "sleep-rest", "beauty-care", "dental-clinic", "shopping-mall"];

/** The wanted categories first, then the rest in the order they came: the chips on the home page and the phone's search window. */
export function wantedFirst<T extends { slug: string }>(categories: T[]): T[] {
  return [...WANTED.flatMap((slug) => categories.filter((c) => c.slug === slug)), ...categories.filter((c) => !WANTED.includes(c.slug))];
}
