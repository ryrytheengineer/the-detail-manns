"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { site } from "@/config/site";
import type { Availability } from "@/lib/availability";

const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, "0");
const toIso = (t: number) => {
  const d = new Date(t);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};
const toUtc = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function formatDate(isoDate: string) {
  if (!isoDate) return "";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(toUtc(isoDate)));
}

type Status = "open" | "taken" | "closed" | "out";

/**
 * Month calendar for picking a day. Days Josh is already booked (from the
 * calendar feed), non-working days and days outside the booking window are
 * shown but cannot be chosen. Arrow keys move between days.
 */
export function DatePicker({
  value,
  onChange,
  invalid,
  describedBy,
}: {
  value: string;
  onChange: (isoDate: string) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  const { workdays, leadDays, windowDays, timeZone } = site.booking;
  const [data, setData] = useState<Availability | null>(null);
  const [failed, setFailed] = useState(false);
  const [month, setMonth] = useState<{ y: number; m: number } | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/availability")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: Availability) => {
        if (!live) return;
        setData(d);
        // Open on the month of the chosen day, or of the first day that can
        // be chosen, so nobody lands on a month with nothing available.
        const taken = new Set(d.blocked);
        const from = toUtc(d.from);
        let open = from + leadDays * DAY;
        for (let t = open; t <= from + windowDays * DAY; t += DAY) {
          if (workdays.includes(new Date(t).getUTCDay()) && !taken.has(toIso(t))) {
            open = t;
            break;
          }
        }
        const [y, m] = (value || toIso(open)).split("-").map(Number);
        setMonth({ y, m: m - 1 });
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
    // Load once; `value` is only used to pick the starting month.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const blocked = useMemo(() => new Set(data?.blocked ?? []), [data]);

  if (failed) {
    return (
      <p className="mt-3 border border-paper/25 px-4 py-3 text-[0.9375rem] text-paper/80" role="alert">
        The calendar could not be loaded. Reload the page, or write your preferred day in the notes below.
      </p>
    );
  }
  if (!data || !month) {
    return <div aria-busy className="mt-3 h-[22rem] animate-pulse border border-paper/25 bg-paper/5" />;
  }

  const first = toUtc(data.from) + leadDays * DAY;
  const last = toUtc(data.from) + windowDays * DAY;
  const statusOf = (t: number): Status => {
    if (t < first || t > last) return "out";
    if (!workdays.includes(new Date(t).getUTCDay())) return "closed";
    if (blocked.has(toIso(t))) return "taken";
    return "open";
  };

  const monthStart = Date.UTC(month.y, month.m, 1);
  const daysInMonth = new Date(Date.UTC(month.y, month.m + 1, 0)).getUTCDate();
  const lead = new Date(monthStart).getUTCDay();
  const cells: (number | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => monthStart + i * DAY),
  ];
  const canPrev = monthStart > toUtc(data.from);
  const canNext = Date.UTC(month.y, month.m + 1, 1) <= last;
  const step = (n: number) => {
    const d = new Date(Date.UTC(month.y, month.m + n, 1));
    setMonth({ y: d.getUTCFullYear(), m: d.getUTCMonth() });
  };
  const title = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(monthStart),
  );

  // The one day that sits in the tab order: the chosen day if it is in this month, else the first open day.
  const openDays = cells.filter((t): t is number => t !== null && statusOf(t) === "open");
  const tabStop = openDays.find((t) => toIso(t) === value) ?? openDays[0];

  function onKey(e: React.KeyboardEvent, t: number) {
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!move) return;
    e.preventDefault();
    // Walk in that direction to the next open day in this month.
    for (let n = t + move * DAY; n >= monthStart && n < monthStart + daysInMonth * DAY; n += move * DAY) {
      if (statusOf(n) === "open") {
        grid.current?.querySelector<HTMLButtonElement>(`[data-day="${toIso(n)}"]`)?.focus();
        return;
      }
    }
  }

  return (
    <div
      className={`mt-3 border ${invalid ? "border-alert" : "border-paper/25"}`}
      role="group"
      aria-label="Choose a day"
      aria-describedby={describedBy}
    >
      <div className="flex items-center justify-between border-b border-paper/25 px-4 py-3">
        <p className="wide text-[1.25rem] leading-none text-paper" aria-live="polite">
          {title}
        </p>
        <div className="flex gap-px">
          <button type="button" onClick={() => step(-1)} disabled={!canPrev} aria-label="Previous month" className="flex h-11 w-11 items-center justify-center text-paper transition-opacity disabled:opacity-25">
            <ChevronLeft size={18} strokeWidth={1.5} />
          </button>
          <button type="button" onClick={() => step(1)} disabled={!canNext} aria-label="Next month" className="flex h-11 w-11 items-center justify-center text-paper transition-opacity disabled:opacity-25">
            <ChevronRight size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 px-2 pt-3">
        {WEEKDAYS.map((d) => (
          <span key={d} className="label pb-2 text-center text-paper/60">
            {d}
          </span>
        ))}
      </div>
      <div ref={grid} className="grid grid-cols-7 gap-px px-2 pb-2">
        {cells.map((t, i) => {
          if (t === null) return <span key={`pad-${i}`} />;
          const isoDate = toIso(t);
          const status = statusOf(t);
          const selected = isoDate === value;
          const day = new Date(t).getUTCDate();
          const reason = { open: "available", taken: "already booked", closed: "closed", out: "not bookable" }[status];
          return (
            <button
              key={isoDate}
              type="button"
              data-day={isoDate}
              disabled={status !== "open"}
              tabIndex={t === tabStop ? 0 : -1}
              aria-pressed={selected}
              aria-label={`${formatDate(isoDate)}, ${reason}`}
              onClick={() => onChange(selected ? "" : isoDate)}
              onKeyDown={(e) => onKey(e, t)}
              className={`relative flex aspect-square max-h-14 items-center justify-center text-[0.9375rem] tabular-nums transition-colors duration-200 ${
                selected
                  ? "bg-amber font-semibold text-ink"
                  : status === "open"
                    ? "text-paper hover:bg-paper/15"
                    : status === "taken"
                      ? "text-paper/35 line-through decoration-paper/40"
                      : "text-paper/25"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-paper/25 px-4 py-3">
        <p className="label flex flex-wrap gap-x-5 gap-y-1 text-paper/70">
          <span>Open</span>
          <span className="line-through decoration-paper/40 opacity-60">Booked</span>
          <span className="opacity-40">Closed</span>
        </p>
        <p className="label text-paper/70">
          {data.source === "calendar"
            ? "Live from Josh's calendar"
            : data.source === "error"
              ? "Calendar unreachable: booked days may be missing"
              : "Preview: Josh's calendar is not connected yet"}
        </p>
      </div>
      <p className="sr-only">Times shown for {timeZone}.</p>
    </div>
  );
}
