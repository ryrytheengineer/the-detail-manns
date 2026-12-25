import { site } from "@/config/site";
import { addOns, quoteServiceOptions, sizes, type Size } from "@/data/services";

/**
 * A booking as the form collects it. The same checks run in the browser
 * (so mistakes show up beside the field) and again on the server before
 * any payment is started.
 */
export type Booking = {
  name: string;
  email: string;
  phone: string;
  vehicle: string;
  /** Vehicle size, which sets the price. */
  size: Size | "";
  /** One or more service slugs, or just "not-sure". */
  services: string[];
  /** Names of the add-ons wanted, as on the price list. */
  addOns: string[];
  /** Chosen day, "YYYY-MM-DD". */
  date: string;
  /** Chosen start time, one of site.booking.startTimes, e.g. "9:00 AM". */
  time: string;
  /** Where the vehicle will be: address or ZIP, used to check the travel radius. */
  location: string;
  details: string;
  /** "yes" once the customer has agreed to empty the vehicle first. */
  acknowledged: string;
  /** "yes" once the customer has agreed to the deposit terms. */
  agreed: string;
};
export type BookingField = keyof Booking;

/** Where the browser keeps a half-filled booking, so a reload does not lose it. */
export const BOOKING_STORAGE_KEY = "tdm.booking.v5";

export const emptyBooking: Booking = {
  name: "",
  email: "",
  phone: "",
  vehicle: "",
  size: "",
  services: [],
  addOns: [],
  date: "",
  time: "",
  location: "",
  details: "",
  acknowledged: "",
  agreed: "",
};

type TextField = Exclude<BookingField, "services" | "addOns">;

/** Longest value kept for each text field (Stripe stores at most 500 characters per detail). */
const LIMITS: Record<TextField, number> = {
  name: 120,
  email: 200,
  phone: 40,
  vehicle: 120,
  size: 10,
  date: 10,
  time: 12,
  location: 300,
  details: 490,
  acknowledged: 3,
  agreed: 3,
};

const known = (values: unknown, allowed: string[]) =>
  Array.isArray(values) ? allowed.filter((v) => values.includes(v)) : [];

/**
 * Turn whatever arrived over the network into a Booking: trimmed,
 * length-limited text, and only services and add-ons that exist.
 */
export function readBooking(input: unknown): Booking {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out: Booking = { ...emptyBooking, services: [], addOns: [] };
  for (const key of Object.keys(LIMITS) as TextField[]) {
    const v = src[key];
    (out[key] as string) = typeof v === "string" ? v.trim().slice(0, LIMITS[key]) : "";
  }
  const chosen = known(
    src.services,
    quoteServiceOptions.map((o) => o.value),
  );
  // "Not sure yet" only stands on its own.
  out.services = chosen.length > 1 ? chosen.filter((v) => v !== "not-sure") : chosen;
  out.addOns = known(
    src.addOns,
    addOns.map((a) => a.name),
  );
  return out;
}

export function validateBooking(f: Booking): Partial<Record<BookingField, string>> {
  const e: Partial<Record<BookingField, string>> = {};
  if (!f.name.trim()) e.name = "Enter your name.";
  if (!f.email.trim()) e.email = "Enter an email address so Josh can reach you.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()))
    e.email = "That email address looks incomplete. Check it and try again.";
  if (f.phone.trim() && f.phone.replace(/\D/g, "").length < 10)
    e.phone = "Enter a 10-digit phone number, or leave this blank.";
  if (!f.vehicle.trim()) e.vehicle = "Enter the make and model, for example “2021 Mazda CX-5”.";
  if (!f.services.length) e.services = "Choose at least one service. “Not sure yet” is fine.";
  if (!sizes.some((s) => s.value === f.size)) e.size = "Choose the size of the vehicle. It sets the price.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) e.date = "Choose an open day on the calendar.";
  if (!site.booking.startTimes.includes(f.time)) e.time = "Choose a start time.";
  if (!f.location.trim()) e.location = "Enter the address or ZIP code where the vehicle will be.";
  if (f.acknowledged !== "yes") e.acknowledged = "Tick the box to confirm the vehicle will be emptied first.";
  if (f.agreed !== "yes") e.agreed = "Tick the box to agree to the deposit terms.";
  return e;
}

const DAY = 86_400_000;
const toUtc = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

/**
 * Whether a day can be booked: a working day, inside the booking window,
 * far enough ahead, and not already taken. `from` is today in the business
 * time zone and `blocked` the taken days, both from getAvailability().
 */
export function isOpenDay(date: string, a: { from: string; blocked: string[] }): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const { leadDays, windowDays, workdays } = site.booking;
  const t = toUtc(date);
  const today = toUtc(a.from);
  if (Number.isNaN(t) || t < today + leadDays * DAY || t > today + windowDays * DAY) return false;
  if (!workdays.includes(new Date(t).getUTCDay())) return false;
  return !a.blocked.includes(date);
}

/** "Tuesday, December 1, 2026" */
export function longDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** "Interior detailing + Paint correction" */
export const servicesLabel = (chosen: string[]) =>
  quoteServiceOptions
    .filter((o) => chosen.includes(o.value))
    .map((o) => o.label)
    .join(" + ");
export const sizeLabel = (size: string) => sizes.find((s) => s.value === size)?.label ?? "";
