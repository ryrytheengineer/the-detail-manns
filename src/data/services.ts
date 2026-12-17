import type { ClipKey } from "./clips";
import type { PhotoKey } from "./photos";

/**
 * Services and prices.
 *
 * Every name, price and "what's included" line here is copied from the
 * price list Josh supplied on 29 November 2026 (see site.ratesAsOf).
 * Nothing is invented. Prices are whole dollars, by vehicle size.
 */

export type Size = "sedan" | "suv" | "truck";

export const sizes: { value: Size; label: string }[] = [
  { value: "sedan", label: "Sedan" },
  { value: "suv", label: "SUV" },
  { value: "truck", label: "Truck" },
];

/**
 * One priced line: a price for each vehicle size. Paint correction and
 * ceramic coating are sold together with a detail, so each of their lines
 * says which one it is built on (`base`).
 */
export type Rate = { name: string; note?: string; base?: "exterior" | "full" } & Record<Size, number>;

/** An extra with a single price, or a range, as printed on the price list. */
export type AddOn = { name: string; note?: string; price: string };

export type Service = {
  slug: string;
  name: string;
  /** One line for the homepage list. */
  summary: string;
  /** Longer paragraph for the services page. */
  body: string;
  photo: PhotoKey;
  /** Walkaround clip shown beside the service on the homepage. */
  clip: ClipKey;
  /** What the price list says the service covers. */
  includes?: { title: string; items: string[] };
  rates: Rate[];
};

const ONE_STEP = "Removes light swirls, improves gloss and clarity";
const TWO_STEP = "Removes moderate to heavy defects for maximum clarity";
const ONE_STEP_COAT = "For newer or well-maintained paint";
const TWO_STEP_COAT = "Maximum defect removal and protection";

export const services: Service[] = [
  {
    slug: "interior",
    name: "Interior detailing",
    summary: "The cabin cleaned and conditioned by hand, seat by seat, surface by surface.",
    body: "The inside of a car is where you actually spend your time. An interior detail works through the cabin by hand. Seat and carpet shampoo, leather conditioning and pet hair removal can be added when a car needs more.",
    photo: "interiorRed",
    clip: "redInterior",
    includes: {
      title: "Included",
      items: [
        "Thorough vacuum",
        "Floors, carpets and mats",
        "Dash, console and door panels",
        "All surfaces cleaned and conditioned",
        "Interior windows",
      ],
    },
    rates: [{ name: "Interior only", sedan: 115, suv: 125, truck: 140 }],
  },
  {
    slug: "exterior",
    name: "Exterior detailing",
    summary: "Paint, wheels, tires and trim washed by hand and dried streak-free.",
    body: "An exterior detail is a hand wash and decontamination, with the wheels, tires and trim cleaned and dressed. Engine bay cleaning, headlight restoration, paint sealant and wax, and wheel and trim coatings can be added to suit the car.",
    photo: "exteriorPickup",
    clip: "whiteCoupe",
    includes: {
      title: "Included",
      items: [
        "Hand wash and decontamination",
        "Wheels, tires and wheel wells cleaned",
        "Exterior trim cleaning",
        "Tires and trim dressing",
        "Hand dry for a streak-free finish",
      ],
    },
    rates: [{ name: "Exterior only", sedan: 115, suv: 125, truck: 140 }],
  },
  {
    slug: "paint-correction",
    name: "Paint correction",
    summary: "Imperfections levelled out of the paint so it reads clear and deep again.",
    body: "Correction removes defects from the paint instead of hiding them. Josh is trained in sanding and leveling techniques to safely remove imperfections, improve clarity and restore a smooth, refined finish. It is priced together with an exterior or full detail, in one or two steps.",
    photo: "exteriorBlackSuv",
    clip: "blackPickup",
    rates: [
      { name: "Exterior detail + 1-step correction", base: "exterior", note: ONE_STEP, sedan: 450, suv: 525, truck: 600 },
      { name: "Exterior detail + 2-step correction", base: "exterior", note: TWO_STEP, sedan: 650, suv: 775, truck: 875 },
      { name: "Full detail + 1-step correction", base: "full", note: ONE_STEP, sedan: 575, suv: 650, truck: 725 },
      { name: "Full detail + 2-step correction", base: "full", note: TWO_STEP, sedan: 775, suv: 900, truck: 1000 },
    ],
  },
  {
    slug: "ceramic-coating",
    name: "Ceramic coating",
    summary: "Shield Carbon X, a 5 to 7 year coating, installed over corrected paint.",
    body: "A ceramic coating adds gloss while protecting the vehicle from UV rays, dirt and environmental contaminants. Josh installs Shield Carbon X, a 5 to 7 year coating, over a one-step or two-step paint correction, together with an exterior or full detail.",
    photo: "exteriorBlackWagon",
    clip: "blueSedan",
    includes: {
      title: "Shield Carbon X, as described by its maker",
      items: [
        "5 to 7 years of protection",
        "Advanced graphene technology",
        "Extreme hydrophobic properties",
        "Increased depth, gloss and clarity",
        "Higher chemical and UV resistance",
        "Makes maintenance easier",
      ],
    },
    rates: [
      { name: "Exterior detail + 1-step + ceramic coat", base: "exterior", note: ONE_STEP_COAT, sedan: 800, suv: 900, truck: 1000 },
      { name: "Exterior detail + 2-step + ceramic coat", base: "exterior", note: TWO_STEP_COAT, sedan: 1000, suv: 1150, truck: 1300 },
      { name: "Full detail + 1-step + ceramic coat", base: "full", note: ONE_STEP_COAT, sedan: 900, suv: 1025, truck: 1150 },
      { name: "Full detail + 2-step + ceramic coat", base: "full", note: TWO_STEP_COAT, sedan: 1100, suv: 1275, truck: 1450 },
    ],
  },
];

/** Interior and exterior together. */
export const fullDetail = {
  slug: "full-detail",
  name: "Full detail",
  includes: {
    title: "Included",
    items: [
      "Hand wash and decontamination",
      "Complete interior cleaning",
      "Vacuum, wipe down and dress",
      "Windows cleaned, in and out",
      "Tires, wheels and trim dressing",
    ],
  },
  rates: [{ name: "Interior and exterior", sedan: 225, suv: 250, truck: 280 }] as Rate[],
};

/**
 * Maintenance plans: regular, lighter visits after a full detail. Prices
 * per visit are from Josh's updated sheet of 17 December 2026 (they replace
 * the 29 November plan sheet). The same plans are offered to fleets.
 */
export const maintenance = {
  slug: "maintenance",
  plans: [
    { name: "Weekly", note: "Every week. Ideal for consistently clean vehicles", sedan: 100, suv: 115, truck: 130 },
    { name: "Monthly", note: "Every 4 weeks. Recommended for daily drivers", sedan: 175, suv: 200, truck: 225 },
    { name: "Quarterly", note: "Every 3 months. Seasonal vehicle care", sedan: 200, suv: 225, truck: 250 },
  ] as Rate[],
  /** What a plan gives you, from the 17 December sheet. */
  perks: ["Consistent care", "Convenient mobile service", "Priority scheduling"],
  includes: {
    title: "Included in each visit",
    items: [
      "Exterior hand wash",
      "Wheel and tire cleaning",
      "Tire dressing",
      "Interior vacuuming",
      "Interior surface wipe-down",
      "Window cleaning, inside and out",
      "Door jamb cleaning",
      "Light spot cleaning",
    ],
  },
  requirements: [
    "An initial full detail at the regular price is required to qualify.",
    "Pricing varies by vehicle size and condition.",
    "Customers must maintain scheduled appointments.",
    "Excessive dirt, pet hair, stains and shampooing may incur additional charges.",
    "A $50 cancellation fee applies with less than 24 hours' notice.",
    "Travel fees apply outside the 20-mile service radius.",
  ],
};

/**
 * Fleet detailing: commercial vehicles, company cars, work trucks and vans.
 * Volume discounts from Josh's fleet notes of 17 December 2026.
 */
export const fleet = {
  slug: "fleet",
  discounts: [
    { vehicles: "2 to 4 vehicles", discount: "5% off" },
    { vehicles: "5 to 9 vehicles", discount: "10% off" },
    { vehicles: "10 to 19 vehicles", discount: "15% off" },
    { vehicles: "20 or more vehicles", discount: "Custom pricing" },
  ],
  pricingNote: "Pricing varies based on vehicle size, condition, number of vehicles and service frequency.",
};

/** The price list's own note above the add-ons. */
export const addOnsNote = "Discount price if you choose multiple services.";

export const addOns: AddOn[] = [
  { name: "Pet hair removal", note: "Depending on condition", price: "$60 – $120" },
  { name: "Shampoo seats", price: "$100" },
  { name: "Shampoo carpets", price: "$100" },
  { name: "Headlight restoration", price: "$130" },
  { name: "Engine bay cleaning", price: "$75" },
  { name: "Leather conditioner", price: "$50" },
  { name: "Paint sealant and wax", note: "Depends on size", price: "$75 and up" },
  { name: "Ceramic trim coating", price: "$75" },
  { name: "Wheel coating", note: "Front only", price: "$75" },
  { name: "Full wheel coating", note: "All 4 wheels", price: "$200" },
];

/** "$1,150" */
export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/** The lowest price a service starts at (sedan, smallest package). */
export const fromPrice = (s: { rates: Rate[] }) => `From ${usd(Math.min(...s.rates.map((r) => r.sedan)))}`;

/**
 * Services offered in the booking form. More than one can be chosen;
 * interior and exterior together are the full detail.
 */
export const quoteServiceOptions = [
  ...services.map((s) => ({ value: s.slug, label: s.name, from: fromPrice(s) as string | null })),
  { value: "not-sure", label: "Not sure yet", from: null as string | null },
];

/**
 * What the price list says a combination of services costs for a vehicle
 * size. The list sells them as packages, so the combination is matched to
 * the package it adds up to:
 *
 *   interior + exterior                  the full detail
 *   paint correction                     comes with an exterior detail
 *   paint correction + interior          comes with a full detail
 *   ceramic coating                      includes correction and an exterior detail
 *   ceramic coating + interior           includes correction and a full detail
 *
 * Returns the lowest and highest matching price (they differ when it
 * depends on a 1-step or 2-step correction) and a few words saying how it
 * was priced. Null when nothing with a listed price is chosen.
 */
export function listedPrice(
  chosen: string[],
  size: Size | "",
): { min: number; max: number; basis: string } | null {
  if (!size) return null;
  const has = (slug: string) => chosen.includes(slug);
  const rates = (slug: string) => services.find((s) => s.slug === slug)?.rates ?? [];
  const interior = has("interior");
  const base = interior ? "full" : "exterior";
  const withDetail = interior ? "with a full detail" : "with an exterior detail";

  let lines: Rate[];
  let basis: string;
  if (has("ceramic-coating")) {
    lines = rates("ceramic-coating").filter((r) => r.base === base);
    basis = `ceramic coating ${withDetail}, over a 1-step or 2-step correction`;
  } else if (has("paint-correction")) {
    lines = rates("paint-correction").filter((r) => r.base === base);
    basis = `1-step or 2-step correction ${withDetail}`;
  } else if (interior && has("exterior")) {
    lines = fullDetail.rates;
    basis = "interior and exterior together are the full detail";
  } else if (interior) {
    lines = rates("interior");
    basis = "interior only";
  } else if (has("exterior")) {
    lines = rates("exterior");
    basis = "exterior only";
  } else {
    return null;
  }
  const prices = lines.map((r) => r[size]);
  return { min: Math.min(...prices), max: Math.max(...prices), basis };
}

/** "$125", or "$525 to $900" when it depends on the package. */
export function listedPriceText(chosen: string[], size: Size | ""): string | null {
  const p = listedPrice(chosen, size);
  if (!p) return null;
  return p.min === p.max ? usd(p.min) : `${usd(p.min)} to ${usd(p.max)}`;
}
