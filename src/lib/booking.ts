import { site } from "@/config/site";
import { quoteServiceOptions, sizes, type Size } from "@/data/services";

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
  service: string;
  /** Chosen day, "YYYY-MM-DD". */
  date: string;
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
export const BOOKING_STORAGE_KEY = "tdm.booking.v3";

export const emptyBooking: Booking = {
  name: "",
  email: "",
  phone: "",
  vehicle: "",
  size: "",
  service: "",
  date: "",
  location: "",
  details: "",
  acknowledged: "",
  agreed: "",
};

/** Longest value kept for each field (Stripe stores at most 500 characters per detail). */
const LIMITS: Record<BookingField, number> = {
  name: 120,
  email: 200,
  phone: 40,
  vehicle: 120,
  size: 10,
  service: 40,
  date: 10,
  location: 300,
  details: 490,
  acknowledged: 3,
  agreed: 3,
};

/** Turn whatever arrived over the network into a Booking of trimmed, length-limited strings. */
export function readBooking(input: unknown): Booking {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out = { ...emptyBooking };
  for (const key of Object.keys(emptyBooking) as BookingField[]) {
    const v = src[key];
    (out[key] as string) = typeof v === "string" ? v.trim().slice(0, LIMITS[key]) : "";
  }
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
  if (!quoteServiceOptions.some((o) => o.value === f.service)) e.service = "Choose a service. “Not sure yet” is fine.";
  if (!sizes.some((s) => s.value === f.size)) e.size = "Choose the size of the vehicle. It sets the price.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) e.date = "Choose an open day on the calendar.";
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

export const serviceLabel = (slug: string) => quoteServiceOptions.find((o) => o.value === slug)?.label ?? "";
export const sizeLabel = (size: string) => sizes.find((s) => s.value === size)?.label ?? "";
