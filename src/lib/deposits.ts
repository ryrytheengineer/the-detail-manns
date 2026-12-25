import { bookedDate, DEPOSIT_KIND, depositsOn, listSessionsSince, wasRefunded } from "./stripe";
import { site } from "@/config/site";
import { emailBooking, needsEmail } from "./notify";

/**
 * Days already held by a deposit.
 *
 * There is no database: Stripe is the record. A day is held when a deposit
 * for it has been paid and not refunded, or when someone is on the payment
 * page for it right now (that page closes by itself after about half an
 * hour). Refunding a deposit in Stripe frees the day again, and changing
 * "date" on the payment in Stripe moves the hold to the new day.
 */

let memo: { at: number; dates: string[] } | null = null;
const FRESH_MS = 20_000;

export async function heldDates(from: string, to: string): Promise<string[]> {
  if (!depositsOn()) return [];
  if (memo && Date.now() - memo.at < FRESH_MS) return memo.dates.filter((d) => d >= from && d <= to);

  const now = Math.floor(Date.now() / 1000);
  const since = now - (site.booking.windowDays + 2) * 86_400;
  try {
    const held = new Set<string>();
    const sessions = await listSessionsSince(since);
    for (const s of sessions) {
      const date = bookedDate(s);
      if (s.metadata?.kind !== DEPOSIT_KIND || !date) continue;
      const paid = s.status === "complete" && s.payment_status === "paid" && !wasRefunded(s);
      const paying = s.status === "open" && s.expires_at > now;
      if (paid || paying) held.add(date);
    }
    // Email Josh any paid booking he has not been emailed about yet (see notify.ts).
    await Promise.allSettled(sessions.filter(needsEmail).map(emailBooking));
    memo = { at: Date.now(), dates: [...held] };
    return memo.dates.filter((d) => d >= from && d <= to);
  } catch (err) {
    console.error("[deposits] could not read held days from Stripe:", err);
    return [];
  }
}

/** Forget the short-lived copy, so a day just held shows as taken at once. */
export function forgetHeldDates() {
  memo = null;
}
