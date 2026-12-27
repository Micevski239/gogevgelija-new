/**
 * Search-oriented copy for category pages. Headings target what people type
 * ("ресторани гевгелија", "dentist gevgelija"); the intro and FAQ are built
 * from the category's real listings so every page carries unique, current
 * content instead of a bare card grid.
 */
import type { Locale } from "./i18n";
import type { ListingCard } from "./content";
import { dayLabel, isAllDay, type DayKey } from "./hours";

const TITLES: Record<string, { mk: string; en: string; mkNoun: string; enNoun: string; mkLead: string; enLead: string }> = {
  food: {
    mk: "Ресторани и храна во Гевгелија", en: "Restaurants and food in Gevgelija", mkNoun: "места за храна", enNoun: "places to eat",
    mkLead: "Пица, скара, пекари и домашна кујна во Гевгелија, со работно време, мени и цени во денари.",
    enLead: "Pizza, grill, bakeries and home cooking in Gevgelija, with opening hours, menus and prices in denars.",
  },
  "cafe-bar": {
    // "кафич" is what people actually type, more than "кафе бар".
    mk: "Кафичи и барови во Гевгелија", en: "Cafés and bars in Gevgelija", mkNoun: "кафичи и барови", enNoun: "cafés and bars",
    mkLead: "Каде на кафе наутро, на коктел или пијалак навечер во Гевгелија, со работно време, мени и настани.",
    enLead: "Where to get coffee in the morning and a cocktail or a drink at night in Gevgelija, with hours, menus and events.",
  },
  "sleep-rest": {
    mk: "Хотели и сместување во Гевгелија", en: "Hotels and accommodation in Gevgelija", mkNoun: "места за сместување", enNoun: "places to stay",
    mkLead: "Хотели, апартмани и вили во Гевгелија, со контакт, локација и што нудат.",
    enLead: "Hotels, apartments and villas in Gevgelija, with contact details, location and amenities.",
  },
  "petrol-station": {
    mk: "Бензински пумпи во Гевгелија", en: "Petrol stations in Gevgelija", mkNoun: "бензински пумпи", enNoun: "petrol stations",
    mkLead: "Бензински пумпи во Гевгелија и на патот кон граничниот премин Богородица.",
    enLead: "Petrol stations in Gevgelija and on the road to the Bogorodica border crossing.",
  },
  "fast-delivery": {
    mk: "Услуги во Гевгелија", en: "Services in Gevgelija", mkNoun: "услуги", enNoun: "services",
    mkLead: "Достава, поправки и други локални услуги во Гевгелија.",
    enLead: "Delivery, repairs and other local services in Gevgelija.",
  },
  barbershop: {
    mk: "Берберници во Гевгелија", en: "Barbershops in Gevgelija", mkNoun: "берберници", enNoun: "barbershops",
    mkLead: "Берберници во Гевгелија со цени на услугите и работно време.",
    enLead: "Barbershops in Gevgelija with service prices and opening hours.",
  },
  "small-business": {
    mk: "Мали бизниси во Гевгелија", en: "Small businesses in Gevgelija", mkNoun: "мали бизниси", enNoun: "small businesses",
    mkLead: "Локални мали бизниси и производители од Гевгелија.",
    enLead: "Local small businesses and makers from Gevgelija.",
  },
  business: {
    mk: "Бизниси во Гевгелија", en: "Businesses in Gevgelija", mkNoun: "бизниси", enNoun: "businesses",
    mkLead: "Компании и професионални услуги во Гевгелија.",
    enLead: "Companies and professional services in Gevgelija.",
  },
  fitness: {
    mk: "Фитнес и теретани во Гевгелија", en: "Gyms and fitness in Gevgelija", mkNoun: "фитнес центри", enNoun: "gyms",
    mkLead: "Теретани и фитнес центри во Гевгелија, со работно време и членарини.",
    enLead: "Gyms and fitness centres in Gevgelija, with opening hours and memberships.",
  },
  bookstore: {
    mk: "Книжарници во Гевгелија", en: "Bookstores in Gevgelija", mkNoun: "книжарници", enNoun: "bookstores",
    mkLead: "Книжарници и канцелариски материјали во Гевгелија.",
    enLead: "Bookstores and stationery shops in Gevgelija.",
  },
  education: {
    mk: "Образование и курсеви во Гевгелија", en: "Education and courses in Gevgelija", mkNoun: "образовни центри", enNoun: "education centres",
    mkLead: "Курсеви, школи и образовни центри во Гевгелија.",
    enLead: "Courses, schools and education centres in Gevgelija.",
  },
  "auto-services": {
    mk: "Авто сервиси во Гевгелија", en: "Car services in Gevgelija", mkNoun: "авто сервиси", enNoun: "car services",
    mkLead: "Авто сервиси, детаилинг и затемнување стакла во Гевгелија.",
    enLead: "Car repair, detailing and window tinting in Gevgelija.",
  },
  "shopping-mall": {
    mk: "Шопинг во Гевгелија", en: "Shopping in Gevgelija", mkNoun: "продавници", enNoun: "shops",
    mkLead: "Трговски центри, маркети и продавници во Гевгелија.",
    enLead: "Shopping centres, supermarkets and shops in Gevgelija.",
  },
  "dental-clinic": {
    mk: "Стоматолози во Гевгелија", en: "Dentists in Gevgelija", mkNoun: "стоматолошки ординации", enNoun: "dental clinics",
    mkLead: "Стоматолошки ординации и клиники во Гевгелија, со услуги и контакт.",
    enLead: "Dental practices and clinics in Gevgelija, with services and contact details.",
  },
  "beauty-care": {
    mk: "Салони за убавина во Гевгелија", en: "Beauty salons in Gevgelija", mkNoun: "салони за убавина", enNoun: "beauty salons",
    mkLead: "Фризерски салони, нокти и шминка во Гевгелија, со цени и термини.",
    enLead: "Hair, nails and make-up in Gevgelija, with prices and opening hours.",
  },
  "photography-videography": {
    mk: "Фотографи и видео во Гевгелија", en: "Photographers in Gevgelija", mkNoun: "фото студија", enNoun: "photo studios",
    mkLead: "Фотографи и видео продукција во Гевгелија за свадби, настани и бизниси.",
    enLead: "Photographers and video production in Gevgelija for weddings, events and businesses.",
  },
};

export function categoryHeading(slug: string, name: string, lang: Locale): string {
  const t = TITLES[slug];
  if (t) return t[lang];
  return lang === "mk" ? `${name} во Гевгелија` : `${name} in Gevgelija`;
}

function noun(slug: string, name: string, lang: Locale): string {
  const t = TITLES[slug];
  if (t) return lang === "mk" ? t.mkNoun : t.enNoun;
  return name.toLowerCase();
}

/** "A, B и C" / "A, B and C". */
export function list(names: string[], lang: Locale): string {
  if (names.length <= 1) return names.join("");
  const and = lang === "mk" ? " и " : " and ";
  return `${names.slice(0, -1).join(", ")}${and}${names[names.length - 1]}`;
}

/** Latest closing time across the week, with every place (and its days) that closes then. */
function latestClosing(listings: ListingCard[]): { closes: string; places: { listing: ListingCard; days: DayKey[] }[] } | null {
  let best = -1;
  let closes = "";
  const byListing = new Map<number, { listing: ListingCard; days: DayKey[] }>();
  for (const l of listings) {
    for (const d of l.hours ?? []) {
      if (d.closed || !d.opens || !d.closes) continue;
      const [oh, om] = d.opens.split(":").map(Number);
      const [ch, cm] = d.closes.split(":").map(Number);
      let score = ch * 60 + cm;
      if (score <= oh * 60 + om) score += 24 * 60;
      if (score > best) {
        best = score;
        closes = d.closes;
        byListing.clear();
      }
      if (score === best) {
        const entry = byListing.get(l.id) ?? { listing: l, days: [] };
        entry.days.push(d.day);
        byListing.set(l.id, entry);
      }
    }
  }
  return best < 0 ? null : { closes, places: [...byListing.values()] };
}

export interface CategoryCopy {
  heading: string;
  lead: string;
  intro: string[];
  faqs: { q: string; a: string }[];
  metaTitle: string;
  metaDescription: string;
}

export function categoryCopy(slug: string, name: string, listings: ListingCard[], lang: Locale): CategoryCopy {
  const heading = categoryHeading(slug, name, lang);
  const t = TITLES[slug];
  const lead = t ? (lang === "mk" ? t.mkLead : t.enLead) : lang === "mk" ? `${name} во Гевгелија, со работно време и контакт.` : `${name} in Gevgelija, with opening hours and contact details.`;
  const n = listings.length;
  const what = noun(slug, name, lang);
  const names = listings.map((l) => l.title);
  const featured = listings.filter((l) => l.featured).map((l) => l.title);
  const always = listings.filter((l) => l.hours?.every(isAllDay));
  const late = latestClosing(listings.filter((l) => !always.includes(l)));
  const alwaysText = always.length === 0 ? "" : `${list(always.map((l) => l.title), lang)} ${lang === "mk" ? (always.length === 1 ? "работи 24 часа" : "работат 24 часа") : always.length === 1 ? "is open 24 hours" : "are open 24 hours"}.`;
  const onSunday = (l: ListingCard) => { const d = l.hours!.find((h) => h.day === "sunday")!; return `${l.title} (${isAllDay(d) ? (lang === "mk" ? "24 часа" : "24 hours") : `${d.opens}-${d.closes}`})`; };
  const sunday = listings.filter((l) => l.hours?.find((d) => d.day === "sunday" && !d.closed));
  const tagCounts = new Map<string, number>();
  for (const l of listings) for (const tag of l.tags) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([tag]) => tag.toLowerCase());

  const intro: string[] = [];
  const faqs: { q: string; a: string }[] = [];

  if (lang === "mk") {
    const have = n === 1 ? `моментално има едно место: ${names[0]}` : `има ${n} ${what} во Гевгелија: ${list(names, lang)}`;
    intro.push(`На GoGevgelija ${have}. За секое место ги имаме адресата, работното време и контактот, а каде што има, и менито со цени.`);
    if (featured.length) intro.push(`Издвоени од нашиот тим: ${list(featured, lang)}.`);
    if (topTags.length) intro.push(`Најчесто ги бараат по: ${topTags.join(", ")}.`);
    faqs.push({ q: `Колку ${what} има во Гевгелија?`, a: `На GoGevgelija моментално има ${n === 1 ? "едно место" : n}: ${list(names, lang)}.` });
    if (late || alwaysText) {
      faqs.push({
        q: `Кое место работи најдоцна?`,
        a: [alwaysText, late && `До ${late.closes} работат: ${list(late.places.map((p) => `${p.listing.title} (${list(p.days.map((d) => dayLabel(d, lang).toLowerCase()), lang)})`), lang)}.`].filter(Boolean).join(" "),
      });
    }
    if (listings.some((l) => l.hours)) {
      faqs.push({
        q: `Кои ${what} работат во недела?`,
        a: sunday.length
          ? `Во недела работат: ${list(sunday.map(onSunday), lang)}.`
          : `Според работното време што го имаме, во недела не работи ниедно од местата.`,
      });
    }
  } else {
    const have = n === 1 ? `currently lists one place: ${names[0]}` : `lists ${n} ${what} in Gevgelija: ${list(names, lang)}`;
    intro.push(`GoGevgelija ${have}. Every place has its address, opening hours and contact details, and many include a menu or price list.`);
    if (featured.length) intro.push(`Featured by our team: ${list(featured, lang)}.`);
    if (topTags.length) intro.push(`Popular with visitors for: ${topTags.join(", ")}.`);
    faqs.push({ q: `How many ${what} are there in Gevgelija?`, a: `GoGevgelija currently lists ${n === 1 ? "one" : n}: ${list(names, lang)}.` });
    if (late || alwaysText) {
      faqs.push({
        q: `Which one stays open latest?`,
        a: [alwaysText, late && `Open until ${late.closes}: ${list(late.places.map((p) => `${p.listing.title} (${list(p.days.map((d) => dayLabel(d, lang)), lang)})`), lang)}.`].filter(Boolean).join(" "),
      });
    }
    if (listings.some((l) => l.hours)) {
      faqs.push({
        q: `Which ${what} are open on Sunday?`,
        a: sunday.length
          ? `Open on Sunday: ${list(sunday.map(onSunday), lang)}.`
          : `Based on the hours we have, none of these places open on Sunday.`,
      });
    }
  }

  const metaTitle = `${heading} (${n})`;
  const metaDescription = lang === "mk"
    ? `${lead} ${list(names.slice(0, 4), lang)}${n > 4 ? " и други" : ""}.`
    : `${lead} ${list(names.slice(0, 4), lang)}${n > 4 ? " and more" : ""}.`;

  return { heading, lead, intro, faqs, metaTitle, metaDescription };
}
