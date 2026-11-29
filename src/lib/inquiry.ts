import { site } from "@/config/site";
import { listedPriceText } from "@/data/services";
import { longDate, serviceLabel, sizeLabel, type Booking } from "./booking";

/**
 * The fallback when the deposit cannot be taken online (Stripe is not
 * connected, or could not be reached): open the visitor's own mail app with
 * the booking written out, addressed to Josh. Nothing is sent by the site.
 */
export function bookingMailto(b: Booking): string {
  const subject = `Booking request: ${b.vehicle || "vehicle"}`;
  const lines = [
    `Name: ${b.name}`,
    `Email: ${b.email}`,
    b.phone ? `Phone: ${b.phone}` : null,
    `Vehicle: ${b.vehicle} (${sizeLabel(b.size)})`,
    `Service: ${serviceLabel(b.service)}`,
    `Listed price: ${listedPriceText(b.service, b.size) ?? "To be quoted"}`,
    `Requested day: ${b.date ? longDate(b.date) : "No preference given"}`,
    `Vehicle location: ${b.location}`,
    `Will empty the vehicle first: ${b.acknowledged === "yes" ? "Yes" : "No"}`,
    `Deposit: not paid online ($${site.deposit.amount} due to hold the day)`,
    "",
    b.details || "(No additional details)",
  ].filter((l) => l !== null);
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}
