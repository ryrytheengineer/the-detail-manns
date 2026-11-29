import { getAvailability } from "@/lib/availability";
import { isOpenDay, readBooking, validateBooking } from "@/lib/booking";
import { forgetHeldDates } from "@/lib/deposits";
import { createDepositSession, depositsOn } from "@/lib/stripe";

/**
 * Start the deposit payment for a booking.
 *
 * Checks the booking again on the server, makes sure the day is still
 * open, then asks Stripe for a payment page and returns its address. No
 * money moves here: the customer pays on Stripe's page.
 *
 * Answers:
 *   200 { url }                      go to this Stripe page
 *   503 { error: "not-configured" }  Stripe is not connected (no key)
 *   422 { error: "invalid", fields } something in the booking is missing or wrong
 *   409 { error: "day-taken" }       the day was taken in the meantime
 *   502 { error: "stripe" }          Stripe could not be reached or refused
 */
export async function POST(req: Request) {
  if (!depositsOn()) return Response.json({ error: "not-configured" }, { status: 503 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid", fields: {} }, { status: 422 });
  }
  const booking = readBooking(body);
  const fields = validateBooking(booking);
  if (Object.keys(fields).length) return Response.json({ error: "invalid", fields }, { status: 422 });

  forgetHeldDates();
  if (!isOpenDay(booking.date, await getAvailability())) {
    return Response.json({ error: "day-taken" }, { status: 409 });
  }

  try {
    const origin = (process.env.SITE_URL || new URL(req.url).origin).replace(/\/$/, "");
    const session = await createDepositSession(booking, origin);
    if (!session.url) throw new Error("Stripe returned no payment page.");
    forgetHeldDates();
    return Response.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] could not start the deposit payment:", err);
    return Response.json({ error: "stripe" }, { status: 502 });
  }
}
