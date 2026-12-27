import { describe, expect, it } from "vitest";
import { fillerPlan } from "./fillers";

// Three categories: one full (5 places), one with two, and four places alone in theirs.
const places = [
  ...[1, 2, 3, 4, 5].map((id) => ({ id, category: 10, canFill: true })),
  ...[6, 7].map((id) => ({ id, category: 20, canFill: true })),
  ...[8, 9, 10, 11].map((id) => ({ id, category: 20 + id, canFill: true })),
];

describe("fillerPlan", () => {
  const plan = fillerPlan(places);
  const shown = (id: number, need: number) => plan.get(id)!.slice(0, need);

  it("never offers the place itself or one of its own category", () => {
    expect(plan.get(6)).not.toContain(6);
    expect(plan.get(6)).not.toContain(7);
    expect(plan.get(1)!.some((id) => id <= 5)).toBe(false);
  });

  it("shares the links out: no place is left without one and none collects most of them", () => {
    const got = new Map<number, number>();
    const need: Record<number, number> = { 6: 3, 7: 3, 8: 4, 9: 4, 10: 4, 11: 4 };
    for (const [id, n] of Object.entries(need)) for (const f of shown(Number(id), n)) got.set(f, (got.get(f) ?? 0) + 1);
    // 22 filler links for the 6 places that are short of company (6 to 11).
    const short = [6, 7, 8, 9, 10, 11].map((id) => got.get(id) ?? 0);
    expect(Math.min(...short)).toBeGreaterThanOrEqual(2);
    expect(Math.max(...[...got.values()])).toBeLessThanOrEqual(4);
  });

  it("leaves out a place without a picture", () => {
    const p = fillerPlan([...places, { id: 12, category: 99, canFill: false }]);
    expect([...p.values()].some((order) => order.includes(12))).toBe(false);
    expect(p.get(12)!.length).toBeGreaterThan(0);
  });

  it("gives the same answer however the places are ordered", () => {
    expect(fillerPlan([...places].reverse())).toEqual(plan);
  });
});
