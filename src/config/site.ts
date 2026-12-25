/**
 * Single source of truth for business facts.
 *
 * Everything here was taken from thedetailmanns.com on 22 Nov 2026 unless a
 * field says otherwise. Fields marked `verified: false` are NOT shown on the
 * site until someone confirms them and flips the flag.
 */

type Unverified<T> = {
  value: T | null;
  verified: boolean;
  /** Where the candidate value came from / what is needed. */
  note: string;
};

export const site = {
  name: "The Detail Manns",
  owner: "Josh Manns",
  /** The people who do the work, in the order they are listed. */
  team: [
    { name: "Josh Manns", role: "Owner and detailer" },
    { name: "Ryan", role: "Detailer" },
  ],
  url: "https://thedetailmanns.com",
  description:
    "Interior and exterior detailing, paint correction and ceramic coating by Josh Manns, a Care Tech trained detailer.",

  email: "thedetailmanns@gmail.com",

  // TODO(before launch): confirm with Josh.
  // As lettered on the van (photos supplied 28 Nov 2026).
  phone: {
    value: "(919) 830-0389",
    verified: true,
    note: "From the van wrap.",
  } as Unverified<string>,
  phoneHref: "tel:+19198300389",

  /** The line on the van and the logo. */
  tagline: "Have pride in your ride.",

  // TODO(before launch): confirm with Josh.
  serviceArea: {
    value: "Raleigh, North Carolina",
    verified: false,
    note: "From a third-party directory listing, not the current site. Confirm the area and whether service is mobile, at a shop, or both.",
  } as Unverified<string>,

  // TODO(before launch): confirm with Josh.
  hours: {
    value: null,
    verified: false,
    note: "The current site only shows today's status. A directory lists Mon–Tue 9–4, Wed–Fri 9–2. Confirm.",
  } as Unverified<string>,

  social: {
    instagram: "https://www.instagram.com/thedetailmanns",
    tiktok: "https://www.tiktok.com/@thedetailmanns1",
  },

  /**
   * Snapshot used when the live Google rating is not available (see
   * src/lib/rating.ts and GOOGLE_PLACES_API_KEY). Update `count` and `asOf`
   * together.
   */
  rating: {
    value: "5.0",
    count: 121,
    source: "Google",
    url: "https://maps.google.com/maps?cid=15539817637607882755",
    asOf: "December 2026",
  },

  /** Prices come from the price list Josh supplied on 29 November 2026. */
  ratesAsOf: "2027",

  /**
   * Booking deposit, paid through Stripe when a customer picks a day
   * (see README, "Deposit"). The site shows every price but only ever
   * charges this amount.
   */
  deposit: {
    /** Whole dollars. */
    amount: 50,
    currency: "usd",
    /** The deposit comes off the final price of the detail. */
    countsTowardTotal: true,
    /**
     * Moving or cancelling. Josh asks for 24 to 48 hours' notice. With at
     * least `noticeHours`, the customer can pick another day or have the
     * deposit refunded; with less, the deposit is kept. (Confirmed by Josh,
     * 29 November 2026; the maintenance plan sheet uses the same 24 hours.)
     */
    noticeHours: 24,
    noticeAskedHours: 48,
  },

  /**
   * Booking calendar. Which days can be requested, before the live calendar
   * (CALENDAR_ICS_URL, see README "Booking calendar") removes the days Josh
   * is already busy.
   */
  booking: {
    /** IANA time zone the business works in. TODO(before launch): confirm. */
    timeZone: "America/New_York",
    /** Days jobs are taken: 0 = Sunday … 6 = Saturday. TODO(before launch): confirm with Josh. */
    workdays: [1, 2, 3, 4, 5] as number[],
    /** Earliest bookable day, counted from today (2 = the day after tomorrow). */
    leadDays: 2,
    /** How far ahead customers can pick a day. */
    windowDays: 60,
    /** Extra closed days, as "YYYY-MM-DD" (holidays, time off not on the calendar). */
    closedDates: [] as string[],
    /** Start times a customer can pick for their day. TODO: confirm with Josh. */
    startTimes: ["8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM"] as string[],
  },

  /**
   * Policies shown beside the booking form and on the services page.
   * Amounts are left empty until Josh sets them; the copy reads correctly
   * with or without a figure.
   */
  policies: {
    /** Applies to every price on the site (2027 menu). */
    condition: "All prices are starting prices. The final quote depends on the vehicle's size and condition and the services requested.",
    /** 2027 menu. */
    minimum: { charge: "$135", note: "Maintenance members are exempt." },
    cleanOut: {
      /** e.g. "$25". TODO(before launch): set the fee, or leave null to say "a fee". */
      fee: null as string | null,
    },
    travel: {
      includedMiles: 20,
      /** Where the radius is measured from, e.g. "Raleigh". TODO(before launch): confirm. */
      from: null as string | null,
      /** 2027 menu: charged on round-trip miles beyond the 20-mile one-way radius. */
      fee: "$1.50 per additional round-trip mile" as string | null,
    },
  },

  nav: [
    { href: "/services", label: "Services" },
    { href: "/fleet", label: "Fleet" },
    { href: "/#work", label: "Work" },
    { href: "/#about", label: "About" },
    { href: "/contact", label: "Contact" },
  ],

  bookHref: "/contact#quote",
};

export type Site = typeof site;
