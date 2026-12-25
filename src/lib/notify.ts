import { site } from "@/config/site";
import { longDate } from "./booking";
import { bookedDate, markNotified, wasNotified, type CheckoutSession } from "./stripe";

/**
 * Emails Josh the full booking when a deposit is paid.
 *
 * Sent through Resend (resend.com) when RESEND_API_KEY is set; without it
 * nothing is sent and the booking is still on the payment in Stripe. Each
 * booking is emailed once: the payment is marked in Stripe after sending.
 *
 * It is tried from two places, so a customer closing the tab early cannot
 * stop it: the confirmation page, and the check for held days that runs
 * whenever someone opens the booking calendar.
 *
 *   RESEND_API_KEY       the Resend API key
 *   BOOKING_EMAIL_FROM   sender, on a domain verified in Resend
 *                        (default "The Detail Manns <bookings@thedetailmanns.com>")
 *   BOOKING_EMAIL_TO     who gets it, comma separated (default site.email)
 */

/** Bookings paid before this went live (25 Dec 2026, 02:30 UTC) are not emailed. */
const EMAIL_SINCE = 1798165414;

const sending = new Set<string>();

export const emailOn = () => Boolean(process.env.RESEND_API_KEY);

export function needsEmail(s: CheckoutSession): boolean {
  return (
    emailOn() &&
    s.created >= EMAIL_SINCE &&
    s.status === "complete" &&
    s.payment_status === "paid" &&
    !wasNotified(s) &&
    !sending.has(s.id)
  );
}

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function emailBooking(s: CheckoutSession): Promise<void> {
  if (!needsEmail(s)) return;
  sending.add(s.id);
  try {
    const m = s.metadata ?? {};
    const date = bookedDate(s) ?? m.date;
    const day = date ? longDate(date) : "Day not given";
    const time = m.start_time || "Start time not given";
    const email = s.customer_details?.email ?? s.customer_email ?? "";
    const paid = s.amount_total != null ? `$${(s.amount_total / 100).toFixed(2).replace(/\.00$/, "")}` : `$${site.deposit.amount}`;
    const rows: [string, string][] = [
      ["Day", day],
      ["Start time", time],
      ["Services", [m.service, m.size].filter(Boolean).join(", ")],
      ["Add-ons", m.add_ons || "None"],
      ["Listed price", m.listed_price || "To be quoted"],
      ["Vehicle", m.vehicle || ""],
      ["Address", m.location || ""],
      ["Name", m.name || s.customer_details?.name || ""],
      ["Phone", m.phone || "Not given"],
      ["Email", email],
      ["Notes", m.notes || "None"],
      ["Deposit", `${paid} paid`],
    ];
    const subject = `New booking: ${day}, ${time}, ${m.service || "detail"}${m.size ? ` (${m.size})` : ""}`;
    const text = [
      `New booking from the website.`,
      ``,
      ...rows.map(([k, v]) => `${k}: ${v}`),
      ``,
      `Reply to this email to reach the customer. The payment is in Stripe: https://dashboard.stripe.com/payments`,
    ].join("\n");
    const html = `<div style="font-family:-apple-system,Helvetica,Arial,sans-serif;font-size:15px;color:#111">
<p style="font-size:18px;margin:0 0 4px"><strong>${esc(day)}, ${esc(time)}</strong></p>
<p style="margin:0 0 16px;color:#555">New booking from thedetailmanns.com</p>
<table style="border-collapse:collapse">${rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:6px 16px 6px 0;color:#666;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`,
      )
      .join("")}</table>
<p style="margin-top:16px;color:#555">Reply to this email to reach the customer. <a href="https://dashboard.stripe.com/payments">Open the payment in Stripe</a>.</p>
</div>`;

    const to = (process.env.BOOKING_EMAIL_TO || site.email).split(/[\s,]+/).filter(Boolean);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.BOOKING_EMAIL_FROM || `${site.name} <bookings@thedetailmanns.com>`,
        to,
        ...(email ? { reply_to: email } : {}),
        subject,
        text,
        html,
      }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Resend answered ${res.status}: ${await res.text().catch(() => "")}`);
    await markNotified(s);
  } catch (err) {
    console.error("[notify] could not email the booking to Josh:", err);
    sending.delete(s.id);
  }
}
