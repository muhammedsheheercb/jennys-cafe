export const WEEKDAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

export interface DayHours {
  closed: boolean;
  open: string;
  close: string;
}

export interface Restaurant {
  name: string;
  slug: string;
  currency: string;
  locale: string;
  timezone: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  opening_hours: Record<Weekday, DayHours>;
}

/** Snapshot of the reference site's live restaurant record. */
export const restaurant: Restaurant = {
  name: "Jenny's Café & Bar",
  slug: "jennys-cafe",
  currency: "GBP",
  locale: "en-GB",
  timezone: "Europe/London",
  phone: "+44 7881 020468",
  email: null,
  address: "25 Stanley Square, Sale M33 7WZ, UK",
  opening_hours: {
    monday: { closed: false, open: "09:00", close: "17:00" },
    tuesday: { closed: false, open: "09:00", close: "17:00" },
    wednesday: { closed: false, open: "09:00", close: "17:00" },
    thursday: { closed: false, open: "09:00", close: "17:00" },
    friday: { closed: false, open: "09:00", close: "22:00" },
    saturday: { closed: false, open: "09:00", close: "22:00" },
    sunday: { closed: false, open: "09:00", close: "17:00" },
  },
};

export const venue = {
  name: "Jenny's",
  fullName: "Jenny's Restaurant, Café & Bar",
  tagline: "Restaurant · Café · Bar",
  address: {
    line1: "Stanley Square",
    town: "Sale",
    county: "Greater Manchester",
  },
  instagram: "jennyscafesale",
  googlePlaceId: "ChIJy2M_rU-se0gRAtEwCFCycms",
  googleMapsHref: "https://maps.google.com/?cid=7742446766207848706",
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=Jenny%27s+caf%C3%A9+%26+bar&query_place_id=ChIJy2M_rU-se0gRAtEwCFCycms",
  tripadvisorHref:
    "https://www.tripadvisor.co.uk/Restaurant_Review-g1022653-d9791585-Reviews-Jenny_s_cafe_bar-Sale_Trafford_Greater_Manchester_England.html",
  takeaway: true,
} as const;

export const happyHour = {
  running: true,
  discount: "50%",
  qualifying: ["Gyros", "Pita club sandwich", "Club sandwich", "Burger"],
  printPage: 1,
  drinks: "Cocktails, mocktails, wines and beer, bottled or draught",
  days: {
    from: "monday",
    to: "thursday",
    label: "Monday to Thursday",
    short: "Mon–Thu",
  },
  window: { start: 660, end: 960, label: "11am – 4pm" },
} as const;

/**
 * Local destinations for links whose real functionality is out of scope.
 * These routes intentionally resolve to the 404 page.
 */
export const routes = {
  home: "/",
  menu: "/menu",
  /** The booking section on the homepage, as on the reference site. */
  book: "/#book",
  tableBooking: "/table-booking",
} as const;

export function addressOf(r: Restaurant | null | undefined): string {
  const a = r?.address?.trim();
  return a && a.replace(/[^a-z]/gi, "").length > 3
    ? a
    : `${venue.address.line1}, ${venue.address.town}`;
}

export function directionsHref(r: Restaurant | null | undefined): string {
  const a = r?.address?.trim();
  return a && a.replace(/[^a-z]/gi, "").length > 3
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${r?.name ?? venue.fullName}, ${a}`)}&query_place_id=${venue.googlePlaceId}`
    : venue.mapsHref;
}
