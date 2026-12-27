/**
 * Search-oriented copy for category pages. Headings target what people type
 * ("ресторани гевгелија", "dentist gevgelija"); the intro and FAQ are built
 * from the category's real listings so every page carries unique, current
 * content instead of a bare card grid.
 */
import type { Locale } from "./i18n";
import type { ListingCard } from "./content";
import { dayLabel, isAllDay, type DayKey } from "./hours";

/** `elFem`: the Greek noun is feminine, so the questions about it say "Πόσες" and "Ποιες ... ανοιχτές". */
const TITLES: Record<string, { mk: string; en: string; el: string; mkNoun: string; enNoun: string; elNoun: string; elFem?: boolean; mkLead: string; enLead: string; elLead: string }> = {
  food: {
    mk: "Ресторани и храна во Гевгелија", en: "Restaurants and food in Gevgelija", mkNoun: "места за храна", enNoun: "places to eat",
    mkLead: "Пица, скара, пекари и домашна кујна во Гевгелија, со работно време, мени и цени во денари.",
    enLead: "Pizza, grill, bakeries and home cooking in Gevgelija, with opening hours, menus and prices in denars.",
    el: "Εστιατόρια και φαγητό στη Γευγελή", elNoun: "μέρη για φαγητό",
    elLead: "Πίτσα, ψητά, φούρνοι και σπιτική κουζίνα στη Γευγελή, με ωράρια, μενού και τιμές σε δηνάρια.",
  },
  "cafe-bar": {
    // "кафич" is what people actually type, more than "кафе бар".
    mk: "Кафичи и барови во Гевгелија", en: "Cafés and bars in Gevgelija", mkNoun: "кафичи и барови", enNoun: "cafés and bars",
    mkLead: "Каде на кафе наутро, на коктел или пијалак навечер во Гевгелија, со работно време, мени и настани.",
    enLead: "Where to get coffee in the morning and a cocktail or a drink at night in Gevgelija, with hours, menus and events.",
    el: "Καφέ και μπαρ στη Γευγελή", elNoun: "καφέ και μπαρ",
    elLead: "Πού να πιείτε καφέ το πρωί και κοκτέιλ ή ποτό το βράδυ στη Γευγελή, με ωράρια, μενού και εκδηλώσεις.",
  },
  "sleep-rest": {
    mk: "Хотели и сместување во Гевгелија", en: "Hotels and accommodation in Gevgelija", mkNoun: "места за сместување", enNoun: "places to stay",
    mkLead: "Хотели, апартмани и вили во Гевгелија, со контакт, локација и што нудат.",
    enLead: "Hotels, apartments and villas in Gevgelija, with contact details, location and amenities.",
    el: "Ξενοδοχεία και διαμονή στη Γευγελή", elNoun: "καταλύματα",
    elLead: "Ξενοδοχεία, διαμερίσματα και βίλες στη Γευγελή, με στοιχεία επικοινωνίας, τοποθεσία και παροχές.",
  },
  "petrol-station": {
    mk: "Бензински пумпи во Гевгелија", en: "Petrol stations in Gevgelija", mkNoun: "бензински пумпи", enNoun: "petrol stations",
    mkLead: "Бензински пумпи во Гевгелија и на патот кон граничниот премин Богородица.",
    enLead: "Petrol stations in Gevgelija and on the road to the Bogorodica border crossing.",
    el: "Βενζινάδικα στη Γευγελή", elNoun: "βενζινάδικα",
    elLead: "Βενζινάδικα στη Γευγελή και στον δρόμο προς τον συνοριακό σταθμό Bogorodica (Εύζωνοι).",
  },
  "fast-delivery": {
    mk: "Услуги во Гевгелија", en: "Services in Gevgelija", mkNoun: "услуги", enNoun: "services",
    mkLead: "Достава, поправки и други локални услуги во Гевгелија.",
    enLead: "Delivery, repairs and other local services in Gevgelija.",
    el: "Υπηρεσίες στη Γευγελή", elNoun: "υπηρεσίες", elFem: true,
    elLead: "Διανομή, επισκευές και άλλες τοπικές υπηρεσίες στη Γευγελή.",
  },
  barbershop: {
    mk: "Берберници во Гевгелија", en: "Barbershops in Gevgelija", mkNoun: "берберници", enNoun: "barbershops",
    mkLead: "Берберници во Гевгелија со цени на услугите и работно време.",
    enLead: "Barbershops in Gevgelija with service prices and opening hours.",
    el: "Κουρεία στη Γευγελή", elNoun: "κουρεία",
    elLead: "Κουρεία στη Γευγελή με τιμές υπηρεσιών και ωράρια.",
  },
  "small-business": {
    mk: "Мали бизниси во Гевгелија", en: "Small businesses in Gevgelija", mkNoun: "мали бизниси", enNoun: "small businesses",
    mkLead: "Локални мали бизниси и производители од Гевгелија.",
    enLead: "Local small businesses and makers from Gevgelija.",
    el: "Μικρές επιχειρήσεις στη Γευγελή", elNoun: "μικρές επιχειρήσεις", elFem: true,
    elLead: "Τοπικές μικρές επιχειρήσεις και παραγωγοί από τη Γευγελή.",
  },
  business: {
    mk: "Бизниси во Гевгелија", en: "Businesses in Gevgelija", mkNoun: "бизниси", enNoun: "businesses",
    mkLead: "Компании и професионални услуги во Гевгелија.",
    enLead: "Companies and professional services in Gevgelija.",
    el: "Επιχειρήσεις στη Γευγελή", elNoun: "επιχειρήσεις", elFem: true,
    elLead: "Εταιρείες και επαγγελματικές υπηρεσίες στη Γευγελή.",
  },
  fitness: {
    mk: "Фитнес и теретани во Гевгелија", en: "Gyms and fitness in Gevgelija", mkNoun: "фитнес центри", enNoun: "gyms",
    mkLead: "Теретани и фитнес центри во Гевгелија, со работно време и членарини.",
    enLead: "Gyms and fitness centres in Gevgelija, with opening hours and memberships.",
    el: "Γυμναστήρια στη Γευγελή", elNoun: "γυμναστήρια",
    elLead: "Γυμναστήρια και κέντρα fitness στη Γευγελή, με ωράρια και συνδρομές.",
  },
  bookstore: {
    mk: "Книжарници во Гевгелија", en: "Bookstores in Gevgelija", mkNoun: "книжарници", enNoun: "bookstores",
    mkLead: "Книжарници и канцелариски материјали во Гевгелија.",
    enLead: "Bookstores and stationery shops in Gevgelija.",
    el: "Βιβλιοπωλεία στη Γευγελή", elNoun: "βιβλιοπωλεία",
    elLead: "Βιβλιοπωλεία και είδη γραφείου στη Γευγελή.",
  },
  education: {
    mk: "Образование и курсеви во Гевгелија", en: "Education and courses in Gevgelija", mkNoun: "образовни центри", enNoun: "education centres",
    mkLead: "Курсеви, школи и образовни центри во Гевгелија.",
    enLead: "Courses, schools and education centres in Gevgelija.",
    el: "Εκπαίδευση και μαθήματα στη Γευγελή", elNoun: "εκπαιδευτικά κέντρα",
    elLead: "Μαθήματα, σχολές και εκπαιδευτικά κέντρα στη Γευγελή.",
  },
  "auto-services": {
    mk: "Авто сервиси во Гевгелија", en: "Car services in Gevgelija", mkNoun: "авто сервиси", enNoun: "car services",
    mkLead: "Авто сервиси, детаилинг и затемнување стакла во Гевгелија.",
    enLead: "Car repair, detailing and window tinting in Gevgelija.",
    el: "Συνεργεία αυτοκινήτων στη Γευγελή", elNoun: "συνεργεία αυτοκινήτων",
    elLead: "Συνεργεία, καθαρισμός αυτοκινήτων και φιμέ τζάμια στη Γευγελή.",
  },
  "shopping-mall": {
    mk: "Шопинг во Гевгелија", en: "Shopping in Gevgelija", mkNoun: "продавници", enNoun: "shops",
    mkLead: "Трговски центри, маркети и продавници во Гевгелија.",
    enLead: "Shopping centres, supermarkets and shops in Gevgelija.",
    el: "Αγορές και καταστήματα στη Γευγελή", elNoun: "καταστήματα",
    elLead: "Εμπορικά κέντρα, σούπερ μάρκετ και καταστήματα στη Γευγελή.",
  },
  "dental-clinic": {
    mk: "Стоматолози во Гевгелија", en: "Dentists in Gevgelija", mkNoun: "стоматолошки ординации", enNoun: "dental clinics",
    mkLead: "Стоматолошки ординации и клиники во Гевгелија, со услуги и контакт.",
    enLead: "Dental practices and clinics in Gevgelija, with services and contact details.",
    el: "Οδοντίατροι στη Γευγελή", elNoun: "οδοντιατρεία",
    elLead: "Οδοντιατρεία και κλινικές στη Γευγελή, με υπηρεσίες και στοιχεία επικοινωνίας.",
  },
  "beauty-care": {
    mk: "Салони за убавина во Гевгелија", en: "Beauty salons in Gevgelija", mkNoun: "салони за убавина", enNoun: "beauty salons",
    mkLead: "Фризерски салони, нокти и шминка во Гевгелија, со цени и термини.",
    enLead: "Hair, nails and make-up in Gevgelija, with prices and opening hours.",
    el: "Κέντρα ομορφιάς στη Γευγελή", elNoun: "κέντρα ομορφιάς",
    elLead: "Κομμωτήρια, νύχια και μακιγιάζ στη Γευγελή, με τιμές και ωράρια.",
  },
  "photography-videography": {
    mk: "Фотографи и видео во Гевгелија", en: "Photographers in Gevgelija", mkNoun: "фото студија", enNoun: "photo studios",
    mkLead: "Фотографи и видео продукција во Гевгелија за свадби, настани и бизниси.",
    enLead: "Photographers and video production in Gevgelija for weddings, events and businesses.",
    el: "Φωτογράφοι στη Γευγελή", elNoun: "φωτογραφικά στούντιο",
    elLead: "Φωτογράφοι και παραγωγή βίντεο στη Γευγελή για γάμους, εκδηλώσεις και επιχειρήσεις.",
  },
};

export function categoryHeading(slug: string, name: string, lang: Locale): string {
  const t = TITLES[slug];
  if (t) return t[lang];
  return { mk: `${name} во Гевгелија`, en: `${name} in Gevgelija`, el: `${name} στη Γευγελή` }[lang];
}

function noun(slug: string, name: string, lang: Locale): string {
  const t = TITLES[slug];
  if (t) return { mk: t.mkNoun, en: t.enNoun, el: t.elNoun }[lang];
  return name.toLowerCase();
}

/** "A, B и C" / "A, B and C" / "A, B και C". */
export function list(names: string[], lang: Locale): string {
  if (names.length <= 1) return names.join("");
  const and = { mk: " и ", en: " and ", el: " και " }[lang];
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
  const lead = t
    ? { mk: t.mkLead, en: t.enLead, el: t.elLead }[lang]
    : { mk: `${name} во Гевгелија, со работно време и контакт.`, en: `${name} in Gevgelija, with opening hours and contact details.`, el: `${name} στη Γευγελή, με ωράρια και στοιχεία επικοινωνίας.` }[lang];
  const n = listings.length;
  const what = noun(slug, name, lang);
  const names = listings.map((l) => l.title);
  const featured = listings.filter((l) => l.featured).map((l) => l.title);
  const always = listings.filter((l) => l.hours?.every(isAllDay));
  const late = latestClosing(listings.filter((l) => !always.includes(l)));
  const one = always.length === 1;
  const allDay = { mk: one ? "работи 24 часа" : "работат 24 часа", en: one ? "is open 24 hours" : "are open 24 hours", el: one ? "λειτουργεί όλο το 24ωρο" : "λειτουργούν όλο το 24ωρο" }[lang];
  // A Greek sentence does not start with a bare name: "Το Gloryon Petrol λειτουργεί…".
  const article = lang === "el" ? (one ? "Το " : "Τα ") : "";
  const alwaysText = always.length === 0 ? "" : `${article}${list(always.map((l) => l.title), lang)} ${allDay}.`;
  const onSunday = (l: ListingCard) => { const d = l.hours!.find((h) => h.day === "sunday")!; return `${l.title} (${isAllDay(d) ? { mk: "24 часа", en: "24 hours", el: "24 ώρες" }[lang] : `${d.opens}-${d.closes}`})`; };
  const sunday = listings.filter((l) => l.hours?.find((d) => d.day === "sunday" && !d.closed));
  const tagCounts = new Map<string, number>();
  // "Pizza" and "pizza" are one tag. A Greek tag with a capital inside it is a name ("Αξιός (Βαρδάρης)") and stays as written.
  const shown = (tag: string) => (lang === "el" && /.\p{Lu}/u.test(tag) ? tag : tag.toLowerCase());
  for (const l of listings) for (const tag of new Set(l.tags.map(shown))) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([tag]) => tag);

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
  } else if (lang === "el") {
    // Names of places are neuter in Greek ("το Pizza Capri"), and so is "μέρος": the answers speak of places, the questions of the noun.
    const fem = Boolean(t?.elFem);
    const have = n === 1 ? `περιλαμβάνει προς το παρόν ένα μέρος: ${names[0]}` : `περιλαμβάνει ${n} ${what} στη Γευγελή: ${list(names, lang)}`;
    intro.push(`Το GoGevgelija ${have}. ${n === 1 ? "Θα" : "Για κάθε μέρος θα"} βρείτε τη διεύθυνση, το ωράριο και τα στοιχεία επικοινωνίας και, όπου υπάρχει, το μενού ή τον τιμοκατάλογο.`);
    if (featured.length) intro.push(`Προτάσεις της ομάδας μας: ${list(featured, lang)}.`);
    if (topTags.length) intro.push(`Δημοφιλή στους επισκέπτες: ${topTags.join(", ")}.`);
    faqs.push({ q: `${fem ? "Πόσες" : "Πόσα"} ${what} υπάρχουν στη Γευγελή;`, a: `Το GoGevgelija περιλαμβάνει προς το παρόν ${n === 1 ? "ένα μέρος" : n}: ${list(names, lang)}.` });
    if (late || alwaysText) {
      faqs.push({
        q: `Ποιο μέρος μένει ανοιχτό μέχρι πιο αργά;`,
        a: [alwaysText, late && `Έως ${late.closes}: ${list(late.places.map((p) => `${p.listing.title} (${list(p.days.map((d) => dayLabel(d, lang)), lang)})`), lang)}.`].filter(Boolean).join(" "),
      });
    }
    if (listings.some((l) => l.hours)) {
      faqs.push({
        q: `${fem ? "Ποιες" : "Ποια"} ${what} είναι ${fem ? "ανοιχτές" : "ανοιχτά"} την Κυριακή;`,
        a: sunday.length
          ? `Την Κυριακή είναι ${sunday.length === 1 ? "ανοιχτό" : "ανοιχτά"}: ${list(sunday.map(onSunday), lang)}.`
          : `Σύμφωνα με τα ωράρια που έχουμε, κανένα από τα μέρη δεν είναι ανοιχτό την Κυριακή.`,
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
  const metaDescription = `${lead} ${list(names.slice(0, 4), lang)}${n > 4 ? { mk: " и други", en: " and more", el: ", καθώς και άλλα μέρη" }[lang] : ""}.`;

  return { heading, lead, intro, faqs, metaTitle, metaDescription };
}
