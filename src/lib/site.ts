/** Site-wide constants: one place for the domain, store links and contact details. */

export const SITE_URL = "https://www.gogevgelija.com";
export const SITE_NAME = "GoGevgelija";

export const APP_STORE_URL = "https://apps.apple.com/mk/app/gogevgelija/id6753878546";
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.micevski239.gogevgelija";
export const IOS_APP_ID = "6753878546";

export const CONTACT_EMAIL = "info@gogevgelija.com";
export const CONTACT_PHONE = "+38978408779";
export const INSTAGRAM_URL = "https://www.instagram.com/gogevgelija/";
export const FACEBOOK_URL = "https://www.facebook.com/gogevgelija1";

/** Live border cameras, the same link the app's Tourism screen opens. */
export const BORDER_CAMERAS_URL = "https://roads.org.mk/patna-mreza/video-kameri/";

export const CITY = {
  name: { en: "Gevgelija", mk: "Гевгелија", el: "Γευγελή" },
  postalCode: "1480",
  country: "MK",
  region: { en: "Southeastern Region", mk: "Југоисточен регион", el: "Νοτιοανατολική Περιφέρεια" },
  geo: { latitude: 41.1392, longitude: 22.5025 },
} as const;
