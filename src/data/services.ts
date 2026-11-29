import type { ClipKey } from "./clips";
import type { PhotoKey } from "./photos";

/**
 * Services and published rates.
 *
 * Names, durations and prices are copied from the booking list on the current
 * site (see site.ratesAsOf). Nothing is invented: where the current site
 * publishes no price (ceramic coating), `rates` is empty and the page says
 * "quoted per vehicle".
 */

export type Rate = {
  name: string;
  duration: string;
  price: string;
};

export type Service = {
  slug: string;
  name: string;
  /** One line for the homepage index. */
  summary: string;
  /** Longer paragraph for the services page. */
  body: string;
  photo: PhotoKey;
  /** Walkaround clip shown beside the service on the homepage. */
  clip: ClipKey;
  rates: Rate[];
  addOns?: Rate[];
};

export const services: Service[] = [
  {
    slug: "interior",
    name: "Interior detailing",
    summary:
      "The cabin cleaned and restored by hand, seat by seat, surface by surface.",
    body: "The inside of a car is where you actually spend your time. An interior detail works through the cabin by hand. Seat shampoo, steam cleaning and pet hair removal are available when a car needs more.",
    photo: "interiorRed",
    clip: "redInterior",
    rates: [
      { name: "Full interior detail, sedan", duration: "1 hr 45 min", price: "$115" },
      { name: "Full interior detail, SUV", duration: "2 hr", price: "$125" },
      { name: "Full interior detail, truck or large vehicle", duration: "2 hr 30 min", price: "$140" },
    ],
    addOns: [
      { name: "Seat shampoo", duration: "1 hr", price: "$50–$100" },
      { name: "Steam cleaning", duration: "1 hr", price: "$40–$80" },
      { name: "Pet hair removal", duration: "1 hr", price: "$60 / $90 / $120" },
    ],
  },
  {
    slug: "exterior",
    name: "Exterior detailing",
    summary:
      "Paint, glass, wheels and trim washed properly, then protected.",
    body: "An exterior detail is a careful wash followed by protection. Clay bar treatment, hand wax, engine bay cleaning and headlight restoration can be added to suit the car.",
    photo: "exteriorPickup",
    clip: "whiteCoupe",
    rates: [
      { name: "Full exterior detail, sedan", duration: "1 hr 30 min", price: "$115" },
      { name: "Full exterior detail, SUV", duration: "1 hr 30 min", price: "$125" },
      { name: "Full exterior detail, truck or large vehicle", duration: "2 hr", price: "$140" },
    ],
    addOns: [
      { name: "Clay bar treatment", duration: "1 hr", price: "$65" },
      { name: "Hand wax", duration: "1 hr 30 min", price: "$100 / $120 / $140" },
      { name: "Engine bay cleaning", duration: "1 hr", price: "$60" },
      { name: "Headlight restoration", duration: "1 hr", price: "$130" },
    ],
  },
  {
    slug: "paint-correction",
    name: "Paint correction",
    summary:
      "Imperfections levelled out of the paint so it reads clear and deep again.",
    body: "Correction removes defects from the paint instead of hiding them. Josh is trained in sanding and leveling techniques to safely remove imperfections, improve clarity and restore a smooth, refined finish.",
    photo: "exteriorBlackSuv",
    clip: "blackPickup",
    rates: [
      { name: "One-step correction, small vehicle", duration: "4 hr", price: "$350" },
      { name: "One-step correction, medium vehicle", duration: "5 hr", price: "$450" },
      { name: "One-step correction, large vehicle", duration: "6 hr", price: "$550" },
    ],
  },
  {
    slug: "ceramic-coating",
    name: "Ceramic coating",
    summary:
      "Professionally installed protection against UV, dirt and the environment.",
    body: "A ceramic coating adds gloss while protecting the vehicle from UV rays, dirt and environmental contaminants. Installation is professional work, and every coating is quoted for the specific vehicle.",
    photo: "exteriorBlackWagon",
    clip: "blueSedan",
    rates: [],
  },
];

/** Interior and exterior together, as published. */
export const fullDetailRates: Rate[] = [
  { name: "Full basic detail, sedan", duration: "2 hr 30 min", price: "$225" },
  { name: "Full basic detail, SUV", duration: "3 hr 30 min", price: "$250" },
  { name: "Full basic detail, truck or large vehicle", duration: "4 hr 30 min", price: "$280" },
];

/** Options offered in the quote form. */
export const quoteServiceOptions = [
  ...services.map((s) => ({ value: s.slug, label: s.name })),
  { value: "full-detail", label: "Full detail, inside and out" },
  { value: "not-sure", label: "Not sure yet" },
];
