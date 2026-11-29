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

/** One priced line: a price for each vehicle size. */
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
      { name: "Exterior detail + 1-step correction", note: ONE_STEP, sedan: 450, suv: 525, truck: 600 },
      { name: "Exterior detail + 2-step correction", note: TWO_STEP, sedan: 650, suv: 775, truck: 875 },
      { name: "Full detail + 1-step correction", note: ONE_STEP, sedan: 575, suv: 650, truck: 725 },
      { name: "Full detail + 2-step correction", note: TWO_STEP, sedan: 775, suv: 900, truck: 1000 },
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
      { name: "Exterior detail + 1-step + ceramic coat", note: ONE_STEP_COAT, sedan: 800, suv: 900, truck: 1000 },
      { name: "Exterior detail + 2-step + ceramic coat", note: TWO_STEP_COAT, sedan: 1000, suv: 1150, truck: 1300 },
      { name: "Full detail + 1-step + ceramic coat", note: ONE_STEP_COAT, sedan: 900, suv: 1025, truck: 1150 },
      { name: "Full detail + 2-step + ceramic coat", note: TWO_STEP_COAT, sedan: 1100, suv: 1275, truck: 1450 },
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
 * Maintenance plans: regular, lighter visits after a full detail. Copied
 * from the plan sheet Josh supplied on 29 November 2026. Prices are per
 * visit. (The sheet also lists "savings" against the full detail price; it
 * notes itself that maintenance is a lighter service, so those are price
 * differences rather than discounts, and they are not shown on the site.)
 */
export const maintenance = {
  slug: "maintenance",
  plans: [
    { name: "Weekly", note: "Every week. Ideal for consistently clean vehicles", sedan: 85, suv: 100, truck: 115 },
    { name: "Monthly", note: "Every 4 weeks. Recommended for daily drivers", sedan: 150, suv: 175, truck: 200 },
    { name: "Quarterly", note: "Every 3 months. Seasonal vehicle care", sedan: 195, suv: 220, truck: 250 },
  ] as Rate[],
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
    "An initial full detail at the regular price is required.",
    "Customers must maintain scheduled appointments.",
    "Excessive dirt, pet hair, stains and shampooing may incur additional charges.",
    "A $50 cancellation fee applies with less than 24 hours' notice.",
    "Travel fees apply outside the 20-mile service radius.",
  ],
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

/** Options offered in the booking form. */
export const quoteServiceOptions = [
  ...services.map((s) => ({ value: s.slug, label: s.name, from: fromPrice(s) as string | null })),
  { value: fullDetail.slug, label: "Full detail, inside and out", from: fromPrice(fullDetail) as string | null },
  { value: "not-sure", label: "Not sure yet", from: null as string | null },
];

/**
 * What the price list says a service costs for a vehicle size: one price,
 * or the lowest and highest package when there are several. Null when the
 * customer has not chosen a service with a listed price.
 */
export function listedPrice(slug: string, size: Size | ""): { min: number; max: number } | null {
  if (!size) return null;
  const rates = slug === fullDetail.slug ? fullDetail.rates : services.find((s) => s.slug === slug)?.rates;
  if (!rates?.length) return null;
  const prices = rates.map((r) => r[size]);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

/** "$125", or "$525 to $900" when it depends on the package. */
export function listedPriceText(slug: string, size: Size | ""): string | null {
  const p = listedPrice(slug, size);
  if (!p) return null;
  return p.min === p.max ? usd(p.min) : `${usd(p.min)} to ${usd(p.max)}`;
}
