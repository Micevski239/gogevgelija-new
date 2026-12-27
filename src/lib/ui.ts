/** Interface copy for the site chrome and shared components, per locale. */
import type { Locale } from "./i18n";
import { TIME_ZONE } from "./hours";

const mk = {
  nav: { places: "Места", events: "Настани", promotions: "Промоции", openNow: "Отворено сега", guides: "Водичи", business: "За бизниси" },
  menu: "Мени",
  close: "Затвори",
  language: "Јазик",
  home: "Почетна",
  searchLabel: "Пребарај",
  searchPlaceholder: "Што барате?",
  search: "Барај",
  open: "Отворено",
  closed: "Затворено",
  openUntil: (t: string) => `Отворено до ${t}`,
  openAllDay: "Отворено 24 часа",
  featured: "Издвоено",
  seeAll: "Види ги сите",
  seeAllPlaces: "Сите места",
  directions: "Насоки",
  call: "Јави се",
  website: "Веб-страница",
  save: "Зачувај во апликацијата",
  hours: "Работно време",
  today: "денес",
  address: "Адреса",
  phone: "Телефон",
  eventsHere: "Настани тука",
  promotionsHere: "Промоции тука",
  guidesHere: "Водичи во кои е ова место",
  joined: (n: number) => (n === 1 ? "1 се приклучи" : `${n} се приклучија`),
  entry: "Влез",
  ageLimit: "Возраст",
  expired: "Истечена",
  code: "Код",
  addToCalendar: "Додај во календар",
  whereAt: "Каде",
  readMin: (n: number) => `${n} мин читање`,
  pastEvents: "Поминати настани",
  activePromos: "Активни промоции",
  expiredPromos: "Истечени промоции",
  partnerTitle: "Имате бизнис во Гевгелија?",
  partnerBody: "Бидете први во вашата категорија, на сајтот, во апликацијата и на Instagram.",
  partnerCta: "Стани партнер",
  footerBlurb: "Локален водич за Гевгелија: места, настани, промоции и туризам.",
  footerPlaces: "Места",
  footerCity: "Гевгелија",
  borderCams: "Граница во живо",
  contact: "Контакт",
  privacy: "Приватност",
  rights: "Сите права задржани.",
  breadcrumbHome: "Почетна",
};

type Copy = typeof mk;

const en: Copy = {
  nav: { places: "Places", events: "Events", promotions: "Deals", openNow: "Open now", guides: "Guides", business: "For business" },
  menu: "Menu",
  close: "Close",
  language: "Language",
  home: "Home",
  searchLabel: "Search",
  searchPlaceholder: "Find a place",
  search: "Search",
  open: "Open",
  closed: "Closed",
  openUntil: (t: string) => `Open until ${t}`,
  openAllDay: "Open 24 hours",
  featured: "Featured",
  seeAll: "See all",
  seeAllPlaces: "All places",
  directions: "Directions",
  call: "Call",
  website: "Website",
  save: "Save in the app",
  hours: "Opening hours",
  today: "today",
  address: "Address",
  phone: "Phone",
  eventsHere: "Events here",
  promotionsHere: "Deals here",
  guidesHere: "Guides that feature this place",
  joined: (n: number) => (n === 1 ? "1 person joined" : `${n} people joined`),
  entry: "Entry",
  ageLimit: "Age",
  expired: "Expired",
  code: "Code",
  addToCalendar: "Add to calendar",
  whereAt: "Where",
  readMin: (n: number) => `${n} min read`,
  pastEvents: "Past events",
  activePromos: "Active deals",
  expiredPromos: "Expired deals",
  partnerTitle: "Run a business in Gevgelija?",
  partnerBody: "Be first in your category, on the website, in the app and on Instagram.",
  partnerCta: "Become a partner",
  footerBlurb: "Local guide to Gevgelija: places, events, deals and tourism.",
  footerPlaces: "Places",
  footerCity: "Gevgelija",
  borderCams: "Live border cameras",
  contact: "Contact",
  privacy: "Privacy",
  rights: "All rights reserved.",
  breadcrumbHome: "Home",
};

const copy: Record<Locale, Copy> = { mk, en };

export function ui(lang: Locale): Copy {
  return copy[lang];
}

/** "1 March 2027" style date in the page language. */
export function formatDate(iso: string, lang: Locale): string {
  const d = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  return new Intl.DateTimeFormat(lang === "mk" ? "mk-MK" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: TIME_ZONE }).format(d);
}
