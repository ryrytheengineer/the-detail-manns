import { site } from "@/config/site";
import { heldDates } from "./deposits";

/**
 * Availability from a calendar feed.
 *
 * Josh's calendars are read through their private iCal (.ics) addresses, set
 * as CALENDAR_ICS_URL (several separated by commas) in .env.local and on
 * Vercel. A day busy on any of them is taken. Google Calendar, Apple iCloud and
 * Outlook all provide one. The address stays on the server: the browser only
 * ever receives a list of dates, never event names or times.
 *
 * Rule: one job per day. Any event on a day (all-day or timed, single or
 * repeating) marks that day as taken. Events marked "free" in the calendar
 * and cancelled events are ignored.
 *
 * Days held by a paid booking deposit are taken too (see deposits.ts), so
 * a day cannot be paid for twice even before Josh adds it to his calendar.
 */

export type Availability = {
  /** "calendar" when the feed was read, "none" when no feed is configured, "error" when it failed. */
  source: "calendar" | "none" | "error";
  /** Taken or closed days, "YYYY-MM-DD", within the booking window. */
  blocked: string[];
  from: string;
  to: string;
};

const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
const utc = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromUtc = (t: number) => {
  const d = new Date(t);
  return iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};

/** Today's date in the business time zone. */
export function todayIn(timeZone: string, now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return parts; // en-CA formats as YYYY-MM-DD
}

type Stamp = { date: string; allDay: boolean; /** Exactly 00:00:00 local time (always true for all-day dates). */ midnight: boolean };

/** Reads DTSTART / DTEND / EXDATE / UNTIL values into a local calendar date. */
function readStamp(value: string, params: string, timeZone: string): Stamp | null {
  const m = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?/);
  if (!m) return null;
  const [, y, mo, d, hh, mi, ss, z] = m;
  if (!hh) return { date: `${y}-${mo}-${d}`, allDay: true, midnight: true };
  if (z) {
    // UTC time: convert to the business time zone before taking the date.
    // Google writes every timed event this way, so local midnight arrives as e.g. 05:00Z.
    const at = new Date(Date.UTC(+y, +mo - 1, +d, +hh, +mi, +ss));
    const clock = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(at);
    return { date: todayIn(timeZone, at), allDay: false, midnight: clock === "00:00:00" };
  }
  // Floating or TZID time: the written date and time are already local.
  void params;
  return { date: `${y}-${mo}-${d}`, allDay: false, midnight: `${hh}${mi}${ss}` === "000000" };
}

type Event = {
  start: Stamp;
  /** Last day the event touches (inclusive). */
  endDate: string;
  rrule?: Record<string, string>;
  exdates: Set<string>;
};

function parseEvents(ics: string, timeZone: string): Event[] {
  // Unfold continuation lines, then walk VEVENT blocks.
  const lines = ics.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const events: Event[] = [];
  let cur: { [k: string]: { params: string; value: string }[] } | null = null;

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") cur = {};
    else if (line === "END:VEVENT" && cur) {
      const get = (k: string) => cur![k]?.[0];
      const status = get("STATUS")?.value;
      const transp = get("TRANSP")?.value;
      const ds = get("DTSTART");
      const start = ds && readStamp(ds.value, ds.params, timeZone);
      if (start && status !== "CANCELLED" && transp !== "TRANSPARENT") {
        const de = get("DTEND");
        const end = de && readStamp(de.value, de.params, timeZone);
        let endDate = start.date;
        if (end) {
          // All-day DTEND is exclusive. A timed event ending exactly at midnight also stops the day before.
          const endsAtMidnight = !end.allDay && end.midnight;
          endDate = end.allDay || endsAtMidnight ? fromUtc(utc(end.date) - DAY) : end.date;
          if (utc(endDate) < utc(start.date)) endDate = start.date;
        }
        const rr = get("RRULE")?.value;
        const rrule = rr ? Object.fromEntries(rr.split(";").map((p) => p.split("=") as [string, string])) : undefined;
        const exdates = new Set<string>();
        for (const ex of cur["EXDATE"] ?? []) {
          for (const v of ex.value.split(",")) {
            const s = readStamp(v, ex.params, timeZone);
            if (s) exdates.add(s.date);
          }
        }
        events.push({ start, endDate, rrule, exdates });
      }
      cur = null;
    } else if (cur) {
      const i = line.indexOf(":");
      if (i < 0) continue;
      const [name, ...params] = line.slice(0, i).split(";");
      (cur[name.toUpperCase()] ??= []).push({ params: params.join(";"), value: line.slice(i + 1).trim() });
    }
  }
  return events;
}

const WEEKDAY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

/** Start dates of every occurrence of an event inside [from, to]. */
function occurrences(ev: Event, from: number, to: number, timeZone: string): number[] {
  const first = utc(ev.start.date);
  const span = utc(ev.endDate) - first;
  if (!ev.rrule) return [first];

  const r = ev.rrule;
  const interval = Math.max(1, Number(r.INTERVAL ?? 1));
  const count = r.COUNT ? Number(r.COUNT) : Infinity;
  const untilStamp = r.UNTIL ? readStamp(r.UNTIL, "", timeZone) : null;
  const until = untilStamp ? utc(untilStamp.date) : Infinity;
  const byday = r.BYDAY?.split(",").map((d) => WEEKDAY.indexOf(d.replace(/^[+-]?\d+/, ""))).filter((n) => n >= 0);
  const out: number[] = [];
  let made = 0;
  const push = (t: number) => {
    if (t < first || t > until || made >= count) return false;
    made++;
    if (t + span >= from && t <= to && !ev.exdates.has(fromUtc(t))) out.push(t);
    return true;
  };
  const stop = Math.min(to, until);
  const guard = 5000; // hard cap on steps for odd rules

  if (r.FREQ === "DAILY") {
    for (let t = first, n = 0; t <= stop && made < count && n < guard; t += DAY * interval, n++) push(t);
  } else if (r.FREQ === "WEEKLY") {
    const days = byday?.length ? byday : [new Date(first).getUTCDay()];
    const weekStart = first - new Date(first).getUTCDay() * DAY;
    for (let w = weekStart, n = 0; w <= stop && made < count && n < guard; w += 7 * DAY * interval, n++) {
      for (const d of [...days].sort((a, b) => a - b)) push(w + d * DAY);
    }
  } else if (r.FREQ === "MONTHLY" || r.FREQ === "YEARLY") {
    const d0 = new Date(first);
    const step = r.FREQ === "YEARLY" ? 12 * interval : interval;
    for (let i = 0, n = 0; made < count && n < guard; i += step, n++) {
      const t = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + i, d0.getUTCDate());
      if (t > stop) break;
      // Skip months that do not have this day (e.g. the 31st).
      if (new Date(t).getUTCDate() === d0.getUTCDate()) push(t);
    }
  } else {
    push(first);
  }
  return out;
}

/** Every date in the window touched by an event in the feed. */
export function busyDates(ics: string, from: string, to: string, timeZone: string): string[] {
  const a = utc(from);
  const b = utc(to);
  const taken = new Set<string>();
  for (const ev of parseEvents(ics, timeZone)) {
    const span = utc(ev.endDate) - utc(ev.start.date);
    for (const t of occurrences(ev, a, b, timeZone)) {
      for (let d = Math.max(t, a); d <= Math.min(t + span, b); d += DAY) taken.add(fromUtc(d));
    }
  }
  return [...taken].sort();
}

export async function getAvailability(): Promise<Availability> {
  const { timeZone, windowDays, closedDates } = site.booking;
  const from = todayIn(timeZone);
  const to = fromUtc(utc(from) + windowDays * DAY);
  const closed = closedDates.filter((d) => d >= from && d <= to);
  const held = await heldDates(from, to);
  const merge = (...lists: string[][]) => [...new Set(lists.flat())].sort();

  // One or more feeds (Josh's business and personal calendars), separated by commas, spaces or new lines.
  const urls = (process.env.CALENDAR_ICS_URL ?? "").split(/[\s,]+/).filter(Boolean);
  if (!urls.length) return { source: "none", blocked: merge(closed, held), from, to };

  try {
    // Every feed must be read: a day busy on any calendar is taken, so a missing feed could double-book.
    const busy = await Promise.all(
      urls.map(async (url) => {
        // webcal:// is just https:// under another name.
        const res = await fetch(url.replace(/^webcal:/i, "https:"), { next: { revalidate: 300 } });
        if (!res.ok) throw new Error(`A calendar feed answered ${res.status}`);
        return busyDates(await res.text(), from, to, timeZone);
      }),
    );
    return { source: "calendar", blocked: merge(...busy, closed, held), from, to };
  } catch (err) {
    console.error("[availability] could not read the calendar feed:", err);
    return { source: "error", blocked: merge(closed, held), from, to };
  }
}
