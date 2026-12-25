import { site } from "@/config/site";

export type Rating = { value: string; count: number; source: string; url: string; asOf: string; live: boolean };

const fallback = (): Rating => ({ ...site.rating, live: false });

/**
 * The Google rating and review count.
 *
 * With GOOGLE_PLACES_API_KEY set (a Google Cloud key with "Places API (New)"
 * enabled), it is read live from Google and refreshed every few hours.
 * GOOGLE_PLACE_ID can pin the listing; without it the listing is found once
 * by name. With no key, or if Google cannot be reached, the snapshot in
 * site.rating is shown instead, so the page never breaks.
 */
export async function getRating(): Promise<Rating> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return fallback();
  const headers = { "X-Goog-Api-Key": key, "Content-Type": "application/json" };
  const next = { revalidate: 6 * 3600 };
  try {
    let place: { rating?: number; userRatingCount?: number } | undefined;
    const id = process.env.GOOGLE_PLACE_ID;
    if (id) {
      const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}`, {
        headers: { ...headers, "X-Goog-FieldMask": "rating,userRatingCount" },
        next,
      });
      if (!res.ok) throw new Error(`Google Places answered ${res.status}`);
      place = await res.json();
    } else {
      const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: { ...headers, "X-Goog-FieldMask": "places.displayName,places.rating,places.userRatingCount" },
        body: JSON.stringify({
          textQuery: `${site.name}, Raleigh, NC`,
          locationBias: { circle: { center: { latitude: 35.8716, longitude: -78.6732 }, radius: 50000 } },
        }),
        next,
      });
      if (!res.ok) throw new Error(`Google Places answered ${res.status}`);
      const data = (await res.json()) as { places?: { displayName?: { text?: string }; rating?: number; userRatingCount?: number }[] };
      place = data.places?.find((p) => p.displayName?.text?.toLowerCase() === site.name.toLowerCase());
    }
    if (!place?.rating || !place.userRatingCount) return fallback();
    const asOf = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: site.booking.timeZone }).format(new Date());
    return { ...site.rating, value: place.rating.toFixed(1), count: place.userRatingCount, asOf, live: true };
  } catch (err) {
    console.error("[rating] could not read the Google rating:", err);
    return fallback();
  }
}
