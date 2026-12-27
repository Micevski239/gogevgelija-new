import { describe, expect, it } from "vitest";
import { breadcrumbJsonLd, faqJsonLd, priceValue } from "./schema";

// Characterization tests: today's JSON-LD shapes, pinned before the builders are shared.
describe("faqJsonLd", () => {
  it("builds the same object the partneri page writes by hand", () => {
    const faqs: [string, string][] = [
      ["Колку чини?", "Бесплатно."],
      ["How long?", "A day."],
    ];
    const byHand = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    };
    const built = faqJsonLd(faqs.map(([q, a]) => ({ q, a })));
    expect(built).toEqual(byHand);
    expect(JSON.stringify(built)).toBe(JSON.stringify(byHand));
  });

  it("is null only for an empty list", () => {
    expect(faqJsonLd([])).toBeNull();
    expect(faqJsonLd([{ q: "A?", a: "B" }])).not.toBeNull();
  });
});

describe("breadcrumbJsonLd", () => {
  it("builds absolute item URLs per locale", () => {
    expect(breadcrumbJsonLd("en", [{ name: "Home", path: "" }, { name: "Places", path: "/mesta" }])).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.gogevgelija.com/en" },
        { "@type": "ListItem", position: 2, name: "Places", item: "https://www.gogevgelija.com/en/mesta" },
      ],
    });
  });
});

describe("priceValue", () => {
  const mkd = (price: number) => ({ price, priceCurrency: "MKD" });
  const eur = (price: number) => ({ price, priceCurrency: "EUR" });

  it.each([
    ["1.200 ден", mkd(1200)], ["1,200", mkd(1200)], ["1 200", mkd(1200)], ["1.200,50 ден.", mkd(1200.5)],
    ["120", mkd(120)], ["120ден", mkd(120)], ["250 MKD", mkd(250)], ["250 МКД", mkd(250)], ["100 den", mkd(100)], ["80 денари", mkd(80)],
    ["120 ден / парче", mkd(120)], ["2.5", mkd(2.5)],
    ["10€", eur(10)], ["€10", eur(10)], ["10 EUR", eur(10)], ["2,50 €", eur(2.5)], ["10 евра", eur(10)],
  ])("reads %s", (text, expected) => {
    expect(priceValue(text)).toEqual(expected);
  });

  it.each(["1+1", "120-150", "120 - 150 ден", "10 USD", "$10", "50%", "50 % попуст", "2 за 100 ден", "100 ден / 2 EUR", "по договор", "", "0.500"])(
    "says nothing for %s rather than guessing", (text) => {
      expect(priceValue(text)).toBeNull();
    });
});
