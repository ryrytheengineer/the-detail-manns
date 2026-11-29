import { connection } from "next/server";
import { getAvailability } from "@/lib/availability";

/** Dates that cannot be booked. Read fresh per request; the feed itself is cached for five minutes. */
export async function GET() {
  await connection();
  return Response.json(await getAvailability(), {
    headers: { "Cache-Control": "no-store" },
  });
}
