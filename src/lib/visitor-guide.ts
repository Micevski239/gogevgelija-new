import { full, type Locale } from "./i18n";

/** The three blog posts the visitor guide is built from (slugs are the same in both languages). */
export const GUIDE_SLUGS = {
  border: "bogorodica-border-crossing-guide",
  travel: "gevgelija-travel-guide-everything-you-need",
  sights: "what-to-see-in-gevgelija",
  numbers: "useful-numbers-and-services-gevgelija",
} as const;

/** Categories shown under "Places for visitors", in this order. */
export const VISITOR_GROUPS = [
  { anchor: "prestoj", slug: "sleep-rest" },
  { anchor: "hrana", slug: "food" },
  { anchor: "stomatolozi", slug: "dental-clinic" },
  { anchor: "shoping", slug: "shopping-mall" },
] as const;

/** A text in two parts, cut on a word boundary: the beginning, which is all a computer shows, and the `rest`. Its lines stay lines. */
export function twoParts(text: string, max = 170): { text: string; rest: string } {
  const flat = text.trim().replace(/\s+/g, (gap) => (gap.includes("\n") ? "\n" : " "));
  if (flat.length <= max) return { text: flat, rest: "" };
  const start = flat.slice(0, max).replace(/\s\S*$/, "").replace(/[,.;:]$/, "");
  return { text: start, rest: flat.slice(start.length) };
}

export function placesCount(n: number, lang: Locale): string {
  if (lang === "el") return n === 1 ? "1 μέρος" : `${n} μέρη`;
  if (lang === "en") return n === 1 ? "1 place" : `${n} places`;
  return n === 1 ? "1 место" : `${n} места`;
}

const mk = {
  title: "Водич за Гевгелија",
  metaTitle: "Водич за Гевгелија: граница, сместување, храна и што да се види",
  metaDescription: "Сè што треба да знае посетител на Гевгелија: граничниот премин Богородица, каде да спие и јаде, стоматолози, шопинг, што да се види и практични информации.",
  intro: "Сè што треба да знае посетител: границата, каде да спие и да јаде, стоматолози, што да се види и практични информации.",
  jumpLabel: "Делови од водичот",
  placesShort: "Места",
  border: "Граница",
  borderTitle: "Граничен премин Богородица",
  borderBody: "Преминот кон Грција (Евзони) е веднаш до Гевгелија. Одговори на прашањата што луѓето најчесто ги бараат пред да тргнат.",
  camerasTitle: "Граница во живо",
  camerasBody: "Камерите на Богородица и другите премини, од Државни патишта.",
  camerasCta: "Отвори ги камерите",
  borderGuide: "Сè за границата",
  borderGuideShort: "Сè за границата",
  sights: "Што да се види",
  sightsBody: "Места во градот и околината, од водичот „Што да се види во Гевгелија“.",
  sightsGuide: "Сè што да се види",
  places: "Места за посетители",
  placesBody: "Сместување, храна, стоматолози и шопинг од GoGevgelija.",
  allIn: "Сите",
  practical: "Практично",
  practicalBody: "Од водичот „Сè што ви треба“: пари, превоз, безбедност и локални совети.",
  practicalGuide: "Сите совети",
  emergency: "Итни броеви",
  emergencyItems: [
    { n: "112", label: "Единствен број за итни случаи" },
    { n: "192", label: "Полиција" },
    { n: "193", label: "Пожарна" },
    { n: "194", label: "Брза помош" },
  ],
  moreNumbers: "Болница и други броеви",
  allGuides: "Водичи",
  seeGuides: (n: number) => `Сите водичи (${n})`,
};

const en: typeof mk = {
  title: "Gevgelija visitor guide",
  metaTitle: "Gevgelija visitor guide: border, places to stay, food and sights",
  metaDescription: "What visitors to Gevgelija need to know: the Bogorodica border crossing, where to sleep and eat, dentists, shopping, what to see and practical information.",
  intro: "What a visitor needs to know: the border, where to sleep and eat, dentists, what to see and practical information.",
  jumpLabel: "Guide sections",
  placesShort: "Places",
  border: "Border",
  borderTitle: "Bogorodica border crossing",
  borderBody: "The crossing to Greece (Evzoni) is right next to Gevgelija. Answers to the questions people look up most before they set off.",
  camerasTitle: "Live border cameras",
  camerasBody: "Cameras at Bogorodica and the other crossings, from the state roads agency.",
  camerasCta: "Open the cameras",
  borderGuide: "More about the border",
  borderGuideShort: "Border guide",
  sights: "What to see",
  sightsBody: "Places in town and nearby, from the guide “What to see in Gevgelija”.",
  sightsGuide: "More to see",
  places: "Places for visitors",
  placesBody: "Places to stay, food, dentists and shopping on GoGevgelija.",
  allIn: "All",
  practical: "Practical",
  practicalBody: "From the guide “Everything you need”: money, transport, safety and local tips.",
  practicalGuide: "All the tips",
  emergency: "Emergency numbers",
  emergencyItems: [
    { n: "112", label: "Single emergency number" },
    { n: "192", label: "Police" },
    { n: "193", label: "Fire brigade" },
    { n: "194", label: "Ambulance" },
  ],
  moreNumbers: "Hospital and other numbers",
  allGuides: "Guides",
  seeGuides: (n: number) => `All guides (${n})`,
};

/** The visitor guide page has no Greek version, so there is no Greek copy for it. */
export function guideCopy(lang: Locale) {
  return full(lang) === "mk" ? mk : en;
}
