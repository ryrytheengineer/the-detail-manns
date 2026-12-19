import type { ClipKey } from "./clips";
import type { PhotoKey } from "./photos";

/**
 * Services and prices.
 *
 * Prices are copied from Josh's 2027 service menu (sent 19 December 2026,
 * see site.ratesAsOf). They are starting prices: the final quote depends on
 * the vehicle's size and condition and the services chosen. "What's
 * included" lines not on the 2027 menu are kept from the 29 November 2026
 * price list. Nothing is invented. Prices are whole dollars, by vehicle size.
 */

export type Size = "sedan" | "suv" | "truck";

export const sizes: { value: Size; label: string }[] = [
  { value: "sedan", label: "Sedan" },
  { value: "suv", label: "SUV" },
  { value: "truck", label: "Truck / large SUV" },
];

/**
 * One priced line: a price for each vehicle size. Paint correction and
 * ceramic coating are sold together with a detail, so each of their lines
 * says which one it is built on (`base`).
 */
export type Rate = { name: string; note?: string } & Record<Size, number>;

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
    rates: [{ name: "Interior detail", sedan: 145, suv: 165, truck: 185 }],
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
    rates: [{ name: "Exterior detail", sedan: 135, suv: 150, truck: 165 }],
  },
  {
    slug: "paint-correction",
    name: "Paint correction",
    summary: "Imperfections levelled out of the paint so it reads clear and deep again.",
    body: "Correction removes defects from the paint instead of hiding them. Josh is trained in sanding and leveling techniques to safely remove imperfections, improve clarity and restore a smooth, refined finish. It is done in one or two steps, and the final quote depends on the paint's condition and prep.",
    photo: "exteriorBlackSuv",
    clip: "blackPickup",
    rates: [
      { name: "One-step paint correction", note: ONE_STEP, sedan: 400, suv: 475, truck: 550 },
      { name: "Two-step paint correction", note: TWO_STEP, sedan: 700, suv: 850, truck: 1000 },
    ],
  },
  {
    slug: "ceramic-coating",
    name: "Ceramic coating",
    summary: "Shield Carbon X, a 5 to 7 year coating, installed over corrected paint.",
    body: "A ceramic coating adds gloss while protecting the vehicle from UV rays, dirt and environmental contaminants. Josh installs Shield Carbon X, a 5 to 7 year coating, and every coating includes a one-step paint correction first. The final quote depends on the paint's condition and prep.",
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
      { name: "5 to 7 year ceramic coating", note: "Includes one-step paint correction", sedan: 1100, suv: 1300, truck: 1500 },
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
  rates: [{ name: "Full detail", note: "Interior and exterior", sedan: 260, suv: 290, truck: 325 }] as Rate[],
};

/** The top package on the 2027 menu. */
export const premium = {
  slug: "premium",
  name: "Premium Detail & Protection",
  includes: {
    title: "Included",
    items: [
      "Complete interior and exterior detail",
      "Paint decontamination and clay bar treatment",
      "Premium paint sealant",
      "Leather conditioning (if applicable)",
      "Exterior trim protection",
      "Door jamb cleaning",
    ],
  },
  rates: [{ name: "Premium Detail & Protection", sedan: 375, suv: 425, truck: 475 }] as Rate[],
};

/**
 * Maintenance plans: regular, lighter visits after a full detail. Prices
 * per visit are from the 2027 menu. The same plans are offered to fleets.
 */
export const maintenance = {
  slug: "maintenance",
  plans: [
    { name: "Weekly", note: "Every week. Ideal for consistently clean vehicles", sedan: 95, suv: 110, truck: 125 },
    { name: "Biweekly", note: "Every 2 weeks", sedan: 120, suv: 135, truck: 150 },
    { name: "Monthly", note: "Every 4 weeks. Recommended for daily drivers", sedan: 160, suv: 180, truck: 200 },
    { name: "Quarterly", note: "Every 3 months. Seasonal vehicle care", sedan: 235, suv: 265, truck: 300 },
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
  /** The 2027 menu's line under the plans. */
  scope: "Designed for regularly maintained vehicles; maintenance visits have a reduced scope compared with deep details.",
  requirements: [
    "An initial full detail at the regular price is required to qualify.",
    "Pricing varies by vehicle size and condition.",
    "Maintenance members are exempt from the $135 minimum mobile service charge.",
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

/** The 2027 menu's line above the add-ons. */
export const addOnsNote = "Customize your detail based on what your vehicle needs.";

export const addOns: AddOn[] = [
  { name: "Pet hair removal", price: "$75 – $150" },
  { name: "Seat shampoo", price: "$125 and up" },
  { name: "Carpet shampoo", price: "$125 and up" },
  { name: "Headlight restoration", price: "$150" },
  { name: "Wax or paint sealant", price: "$90 and up" },
  { name: "Engine bay cleaning", price: "$75 and up" },
  { name: "Trim restoration", price: "$85 and up" },
  { name: "Deep door jamb cleaning", price: "$35 – $60" },
  { name: "Clay bar treatment", price: "$100 and up" },
  { name: "Excessive dirt surcharge", price: "$50 – $150" },
  { name: "Aluminum wheel polishing", price: "$75 – $125 a wheel" },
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
  ...services.slice(0, 2).map((s) => ({ value: s.slug, label: s.name, from: fromPrice(s) as string | null })),
  { value: premium.slug, label: premium.name, from: fromPrice(premium) as string | null },
  ...services.slice(2).map((s) => ({ value: s.slug, label: s.name, from: fromPrice(s) as string | null })),
  { value: "not-sure", label: "Not sure yet", from: null as string | null },
];

/**
 * What the 2027 menu says a combination of services starts at for a
 * vehicle size. The parts are added together:
 *
 *   the detail     Premium if chosen (it is a complete interior and
 *                  exterior detail), else interior + exterior as the full
 *                  detail, else interior or exterior on its own
 *   the paint      ceramic coating (it includes a one-step correction),
 *                  else paint correction, one-step to two-step
 *
 * Returns the lowest and highest total (they differ when it depends on a
 * one-step or two-step correction) and a few words saying how it was
 * priced. Null when nothing with a listed price is chosen.
 */
export function listedPrice(
  chosen: string[],
  size: Size | "",
): { min: number; max: number; basis: string } | null {
  if (!size) return null;
  const has = (slug: string) => chosen.includes(slug);
  const rates = (slug: string) => services.find((s) => s.slug === slug)?.rates ?? [];
  const parts: string[] = [];
  let min = 0;
  let max = 0;
  const add = (lines: Rate[], words: string) => {
    const prices = lines.map((r) => r[size]);
    min += Math.min(...prices);
    max += Math.max(...prices);
    parts.push(words);
  };

  if (has(premium.slug)) add(premium.rates, "Premium Detail & Protection");
  else if (has("interior") && has("exterior")) add(fullDetail.rates, "interior and exterior together are the full detail");
  else if (has("interior")) add(rates("interior"), "interior detail");
  else if (has("exterior")) add(rates("exterior"), "exterior detail");

  if (has("ceramic-coating")) add(rates("ceramic-coating"), "ceramic coating, which includes a one-step correction");
  else if (has("paint-correction")) add(rates("paint-correction"), "one-step or two-step correction");

  if (!parts.length) return null;
  return { min, max, basis: `${parts.join(", plus ")}; starting prices` };
}

/** "From $260", or "From $400 to $700" when it depends on the correction. */
export function listedPriceText(chosen: string[], size: Size | ""): string | null {
  const p = listedPrice(chosen, size);
  if (!p) return null;
  return p.min === p.max ? `From ${usd(p.min)}` : `From ${usd(p.min)} to ${usd(p.max)}`;
}
