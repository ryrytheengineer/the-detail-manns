import { site } from "@/config/site";

/**
 * Quote inquiry transport.
 *
 * The form calls `submitInquiry` and renders whatever it returns. Today it is
 * a local demo that sends nothing. To go live, replace the body with a call
 * to a route handler, email API or booking service and return
 * `{ delivered: true }`. The form's success state is already wired to that.
 */

export type Inquiry = {
  name: string;
  email: string;
  phone: string;
  vehicle: string;
  service: string;
  /** Requested day, "YYYY-MM-DD". A request, not a confirmed booking. */
  date: string;
  /** Where the vehicle will be: address or ZIP, used to check the travel radius. */
  location: string;
  details: string;
  /** "yes" once the customer has ticked the clean-out acknowledgement. */
  acknowledged: string;
  /** File names only in the demo. Upload handling comes with the backend. */
  photoNames: string[];
};

export type InquiryResult =
  | { delivered: true }
  | { delivered: false; reason: "demo" | "error"; message?: string };

export async function submitInquiry(inquiry: Inquiry): Promise<InquiryResult> {
  void inquiry;
  // Local prototype: nothing leaves the browser.
  return { delivered: false, reason: "demo" };
}

function longDate(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** A real, working fallback: opens the visitor's mail app with the inquiry. */
export function inquiryMailto(inquiry: Inquiry, serviceLabel: string): string {
  const subject = `Quote request: ${inquiry.vehicle || "vehicle"}`;
  const lines = [
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    inquiry.phone ? `Phone: ${inquiry.phone}` : null,
    `Vehicle: ${inquiry.vehicle}`,
    `Service: ${serviceLabel}`,
    `Requested day: ${inquiry.date ? longDate(inquiry.date) : "No preference given"}`,
    `Vehicle location: ${inquiry.location}`,
    `Clean-out policy acknowledged: ${inquiry.acknowledged === "yes" ? "Yes" : "No"}`,
    "",
    inquiry.details || "(No additional details)",
    inquiry.photoNames.length
      ? `\nPhotos to attach: ${inquiry.photoNames.join(", ")}`
      : null,
  ].filter((l) => l !== null);
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}
