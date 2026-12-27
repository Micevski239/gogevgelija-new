export interface Fillable {
  id: number;
  category: number | null;
  /** Has a picture, so it can stand in another place's row. */
  canFill: boolean;
}

/**
 * Which places of other kinds fill a place's "more like this" row where its own category has too few. It is decided for
 * all places at once, so the links are shared out: each row takes the places that have the fewest links so far, and
 * among equals the ones nearest after it in the list. Taking "the first few" for every row gave three places most of
 * the links and left others with none.
 *
 * For each place: every place that may fill its row, best first. The caller takes as many as its row still needs.
 */
export function fillerPlan(places: Fillable[], want = 4): Map<number, number[]> {
  const list = [...places].sort((a, b) => a.id - b.id);
  const size = new Map<number, number>();
  for (const p of list) if (p.category !== null) size.set(p.category, (size.get(p.category) ?? 0) + 1);
  // Links a place already gets from the rows of its own category.
  const peers = (p: Fillable) => (p.category === null ? 0 : Math.min(want, (size.get(p.category) ?? 1) - 1));
  const links = new Map(list.map((p) => [p.id, peers(p)]));
  const plan = new Map<number, number[]>();
  list.forEach((p, i) => {
    const order = list
      .map((q, j) => ({ q, after: (j - i + list.length) % list.length }))
      .filter(({ q }) => q.id !== p.id && q.canFill && (p.category === null || q.category !== p.category))
      .sort((a, b) => links.get(a.q.id)! - links.get(b.q.id)! || a.after - b.after)
      .map(({ q }) => q.id);
    for (const id of order.slice(0, want - peers(p))) links.set(id, links.get(id)! + 1);
    plan.set(p.id, order);
  });
  return plan;
}
