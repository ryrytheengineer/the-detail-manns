import { site } from "@/config/site";
import { listedPriceText } from "@/data/services";
import { longDate, servicesLabel, sizeLabel, type Booking } from "./booking";
import { depositPolicy } from "./policy";

/**
 * The deposit, taken through Stripe Checkout.
 *
 * Customers pay on a page hosted by Stripe, so no card details ever touch
 * this site or its server. This file is the whole integration: three calls
 * to Stripe's API, made with fetch so the project carries no payment SDK.
 *
 * It is switched on by STRIPE_SECRET_KEY (see .env.example). Without it
 * nothing here can run and the booking form says payments are not
 * connected instead of pretending to charge.
 */

// STRIPE_API_BASE exists only so tests can point this at a stand-in server.
const API = process.env.STRIPE_API_BASE || "https://api.stripe.com";
const key = () => process.env.STRIPE_SECRET_KEY || "";

export const depositsOn = () => Boolean(key());

/** Marks a Checkout Session as one of this site's booking deposits. */
export const DEPOSIT_KIND = "booking-deposit";

export type CheckoutSession = {
  id: string;
  url: string | null;
  status: "open" | "complete" | "expired" | null;
  payment_status: "paid" | "unpaid" | "no_payment_required";
  amount_total: number | null;
  currency: string | null;
  created: number;
  expires_at: number;
  customer_email: string | null;
  customer_details?: { email?: string | null; name?: string | null } | null;
  metadata: Record<string, string> | null;
  /** An id, or the object when asked for with `expand`. */
  payment_intent?:
    | string
    | null
    | { id?: string; metadata?: Record<string, string> | null; latest_charge?: string | null | { refunded?: boolean } };
};

/** Stripe takes nested values as form fields: a[b][0][c]=1 */
function flatten(value: unknown, prefix: string, out: [string, string][]) {
  if (value === undefined || value === null) return;
  if (Array.isArray(value)) value.forEach((v, i) => flatten(v, `${prefix}[${i}]`, out));
  else if (typeof value === "object")
    for (const [k, v] of Object.entries(value)) flatten(v, prefix ? `${prefix}[${k}]` : k, out);
  else out.push([prefix, String(value)]);
}

async function stripe<T>(method: "GET" | "POST", path: string, params?: Record<string, unknown>): Promise<T> {
  if (!key()) throw new Error("Stripe is not configured (STRIPE_SECRET_KEY is empty).");
  const pairs: [string, string][] = [];
  flatten(params ?? {}, "", pairs);
  const query = new URLSearchParams(pairs);
  const res = await fetch(`${API}${path}${method === "GET" && pairs.length ? `?${query}` : ""}`, {
    method,
    headers: {
      Authorization: `Bearer ${key()}`,
      ...(method === "POST" ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: method === "POST" ? query : undefined,
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
  if (!res.ok) throw new Error(json?.error?.message ?? `Stripe answered ${res.status}`);
  return json as T;
}

/** The details Josh sees on the payment in Stripe. Values are at most 500 characters each. */
function details(b: Booking): Record<string, string> {
  return {
    kind: DEPOSIT_KIND,
    date: b.date,
    start_time: b.time,
    service: servicesLabel(b.services),
    add_ons: b.addOns.join(", ") || "None",
    size: sizeLabel(b.size),
    listed_price: listedPriceText(b.services, b.size) ?? "To be quoted",
    vehicle: b.vehicle,
    location: b.location,
    name: b.name,
    phone: b.phone || "Not given",
    notes: b.details || "None",
  };
}

/**
 * Start a deposit payment for a booking. Returns the Stripe-hosted page to
 * send the customer to. The page is open for a little over half an hour;
 * while it is, the day counts as held (see heldDates in deposits.ts).
 */
export async function createDepositSession(b: Booking, origin: string): Promise<CheckoutSession> {
  const { amount, currency } = site.deposit;
  const what = `${servicesLabel(b.services)}, ${sizeLabel(b.size)}`;
  const meta = details(b);
  return stripe<CheckoutSession>("POST", "/v1/checkout/sessions", {
    mode: "payment",
    submit_type: "book",
    customer_email: b.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency,
          unit_amount: amount * 100,
          product_data: {
            name: `Booking deposit: ${longDate(b.date)}, starting ${b.time}`,
            description: `${what}. ${b.vehicle}. The deposit comes off the final price.`,
          },
        },
      },
    ],
    custom_text: { submit: { message: depositPolicy().terms } },
    metadata: meta,
    payment_intent_data: {
      // Josh sees this first on the payment in Stripe (dashboard, app and payment emails), so it carries the whole booking.
      description: [
        `${longDate(b.date)}, ${b.time}`,
        what,
        b.vehicle,
        b.name,
        b.phone || b.email,
        b.location,
        b.addOns.length ? `Add-ons: ${b.addOns.join(", ")}` : null,
        b.details ? `Notes: ${b.details}` : null,
      ]
        .filter(Boolean)
        .join(" · ")
        .slice(0, 900),
      receipt_email: b.email,
      metadata: meta,
    },
    expires_at: Math.floor(Date.now() / 1000) + 35 * 60,
    success_url: `${origin}/booking/confirmed?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/contact?deposit=cancelled#quote`,
  });
}

export function getSession(id: string): Promise<CheckoutSession> {
  return stripe<CheckoutSession>("GET", `/v1/checkout/sessions/${encodeURIComponent(id)}`, {
    expand: ["payment_intent"],
  });
}

/** Note on the payment that Josh has been emailed about this booking, so he is emailed once. */
export async function markNotified(s: CheckoutSession): Promise<void> {
  const pi = typeof s.payment_intent === "string" ? s.payment_intent : null;
  const id = pi ?? (s.payment_intent && typeof s.payment_intent !== "string" ? (s.payment_intent as { id?: string }).id : null);
  if (!id) return;
  await stripe("POST", `/v1/payment_intents/${encodeURIComponent(id)}`, { metadata: { josh_emailed: "yes" } });
}

/** Whether Josh has already been emailed about this booking. */
export function wasNotified(s: CheckoutSession): boolean {
  const pi = s.payment_intent;
  return Boolean(pi && typeof pi !== "string" && pi.metadata?.josh_emailed === "yes");
}

/** Every Checkout Session created since `since` (Unix seconds), newest first. */
export async function listSessionsSince(since: number): Promise<CheckoutSession[]> {
  const all: CheckoutSession[] = [];
  let after: string | undefined;
  for (let page = 0; page < 6; page++) {
    const res = await stripe<{ data: CheckoutSession[]; has_more: boolean }>("GET", "/v1/checkout/sessions", {
      limit: 100,
      created: { gte: since },
      expand: ["data.payment_intent.latest_charge"],
      starting_after: after,
    });
    all.push(...res.data);
    if (!res.has_more || !res.data.length) break;
    after = res.data[res.data.length - 1].id;
  }
  return all;
}

/**
 * The day a deposit is for. The payment's own copy of the date wins, so
 * Josh can move a booking by editing "date" on the payment in Stripe.
 */
export function bookedDate(s: CheckoutSession): string | undefined {
  const pi = s.payment_intent;
  const moved = pi && typeof pi !== "string" ? pi.metadata?.date : undefined;
  const date = moved || s.metadata?.date;
  return date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined;
}

/** True when the deposit on a paid session has since been refunded in full. */
export function wasRefunded(s: CheckoutSession): boolean {
  const pi = s.payment_intent;
  if (!pi || typeof pi === "string") return false;
  const charge = pi.latest_charge;
  return Boolean(charge && typeof charge !== "string" && charge.refunded);
}
