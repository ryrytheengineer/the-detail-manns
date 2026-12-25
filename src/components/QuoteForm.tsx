"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { addOns, addOnsNote, listedPrice, listedPriceText, quoteServiceOptions, sizes, type Size } from "@/data/services";
import {
  BOOKING_STORAGE_KEY,
  emptyBooking,
  longDate,
  readBooking,
  servicesLabel,
  sizeLabel,
  validateBooking,
  type Booking,
  type BookingField,
} from "@/lib/booking";
import { bookingMailto } from "@/lib/inquiry";
import { TextLink } from "./Action";
import { DatePicker, formatDate } from "./DatePicker";
import { policyText } from "./Policies";

const policy = policyText();
const deposit = `$${site.deposit.amount}`;

/**
 * The form is taken in three short steps so that only a few fields are on
 * screen at a time. `fields` are the ones each step checks before moving on.
 * The last step ends on Stripe's payment page for the deposit.
 */
const STEPS: { title: string; heading: string; fields: BookingField[] }[] = [
  { title: "The car", heading: "Which services, and which car?", fields: ["services", "size", "vehicle"] },
  { title: "Day and place", heading: "When, and where will the car be?", fields: ["date", "time", "location"] },
  {
    title: "Deposit",
    heading: "Your details, then the deposit.",
    fields: ["name", "email", "phone", "acknowledged", "agreed"],
  },
];
const ALL: BookingField[] = STEPS.flatMap((s) => s.fields);
/** The fields that hold a single piece of text (everything except the two lists). */
type TextField = Exclude<BookingField, "services" | "addOns">;

/** Why the payment page could not be opened. Either way, nothing was charged. */
type Stopped = "not-connected" | "failed";

const inputClass =
  "block w-full border-0 border-b border-paper/25 bg-transparent px-0 py-3 text-[1.0625rem] text-paper placeholder:text-paper/40 transition-colors duration-300 focus:border-amber focus:outline-none aria-[invalid=true]:border-alert";
const choiceClass =
  "relative flex min-h-[3.25rem] cursor-pointer flex-col justify-center bg-graphite px-3 py-2.5 text-[0.9375rem] leading-snug text-paper/70 transition-colors duration-200 hover:text-paper has-[:checked]:bg-amber has-[:checked]:font-medium has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-[1.5px] has-[:focus-visible]:outline-offset-[-4px] has-[:focus-visible]:outline-amber sm:px-4";

export function QuoteForm() {
  const [fields, setFields] = useState<Booking>(emptyBooking);
  const [touched, setTouched] = useState<Partial<Record<BookingField, boolean>>>({});
  const [stopped, setStopped] = useState<Stopped | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dayTaken, setDayTaken] = useState(false);
  const [pending, setPending] = useState(false);
  const [restored, setRestored] = useState(false);
  const [step, setStep] = useState(0);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const loaded = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const stoppedRef = useRef<HTMLDivElement>(null);

  // Restore saved progress, any ?service= preselection, and a return from an unpaid deposit (browser only).
  useEffect(() => {
    let next: Booking = emptyBooking;
    let hadSaved = false;
    try {
      const raw = window.localStorage.getItem(BOOKING_STORAGE_KEY);
      if (raw) {
        next = readBooking(JSON.parse(raw));
        hadSaved = Object.values(next).some((v) => (Array.isArray(v) ? v.length > 0 : Boolean(v)));
      }
    } catch {
      /* storage unavailable: carry on without persistence */
    }
    const query = new URLSearchParams(window.location.search);
    const wanted = query.get("service");
    if (wanted === "full-detail") {
      next = { ...next, services: ["interior", "exterior"] };
    } else if (wanted && quoteServiceOptions.some((o) => o.value === wanted)) {
      next = { ...next, services: [wanted] };
    }
    const unpaid = query.get("deposit") === "cancelled";
    loaded.current = true;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage and the address bar */
    setFields(next);
    setRestored(hadSaved && !unpaid);
    if (unpaid) {
      setNotice("The deposit was not paid, so the day is not held. Your details are still here.");
      const errors = validateBooking(next);
      if (![...STEPS[0].fields, ...STEPS[1].fields].some((n) => errors[n])) setStep(2);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(fields));
    } catch {
      /* ignore */
    }
  }, [fields]);

  const errors = validateBooking(fields);
  if (dayTaken && !errors.date) errors.date = "That day was just taken. Choose another open day.";
  const show = (name: BookingField) => (touched[name] ? errors[name] : undefined);
  const set = (name: TextField) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFields((f) => ({ ...f, [name]: e.target.value }));
  const blur = (name: BookingField) => () => setTouched((t) => ({ ...t, [name]: true }));
  const choose = (name: TextField, value: string) => {
    setFields((f) => ({ ...f, [name]: value }));
    setTouched((t) => ({ ...t, [name]: true }));
  };
  /** Tick or untick a service. "Not sure yet" only stands on its own. */
  const toggleService = (value: string) => {
    setFields((f) => {
      const had = f.services.includes(value);
      const rest = f.services.filter((v) => v !== value && v !== "not-sure");
      const services = had ? rest : value === "not-sure" ? ["not-sure"] : [...rest, value];
      return { ...f, services: quoteServiceOptions.map((o) => o.value).filter((v) => services.includes(v)) };
    });
    setTouched((t) => ({ ...t, services: true }));
  };
  const toggleAddOn = (name: string) =>
    setFields((f) => ({
      ...f,
      addOns: addOns.map((a) => a.name).filter((n) => (n === name ? !f.addOns.includes(n) : f.addOns.includes(n))),
    }));

  const service = servicesLabel(fields.services);
  const size = sizeLabel(fields.size);
  const priced = listedPrice(fields.services, fields.size);
  const listed = listedPriceText(fields.services, fields.size);
  const extras = fields.addOns.length ? ", plus add-ons" : "";

  function focusField(name: BookingField) {
    const selector =
      name === "services" || name === "size"
        ? `input[name="${name}"]`
        : name === "date"
          ? "[data-day]:not(:disabled)"
          : `[name="${name}"]`;
    formRef.current?.querySelector<HTMLElement>(selector)?.focus();
  }

  function goTo(i: number) {
    setStep(i);
    requestAnimationFrame(() => {
      const form = formRef.current;
      if (form && form.getBoundingClientRect().top < 72) form.scrollIntoView({ block: "start" });
      stepHeading.current?.focus({ preventScroll: true });
    });
  }

  /** Show the earliest step with something wrong and put the cursor on it. Returns true if there was one. */
  function showFirstProblem(problems: Partial<Record<BookingField, string>>) {
    const at = STEPS.findIndex((st) => st.fields.some((n) => problems[n]));
    if (at === -1) return false;
    const bad = STEPS[at].fields.find((n) => problems[n])!;
    if (at !== step) {
      setStep(at);
      setTimeout(() => focusField(bad), 80);
    } else {
      focusField(bad);
    }
    return true;
  }

  /** Check the fields of the step on screen, then move to the next one. */
  function advance() {
    const names = STEPS[step].fields;
    setTouched((t) => ({ ...t, ...Object.fromEntries(names.map((n) => [n, true])) }));
    const bad = names.find((n) => errors[n]);
    if (bad) {
      focusField(bad);
      return;
    }
    goTo(step + 1);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      advance();
      return;
    }
    setTouched(Object.fromEntries(ALL.map((n) => [n, true])));
    if (showFirstProblem(errors)) return;

    // Ask the server for Stripe's payment page. No money moves until the customer pays there.
    setPending(true);
    setNotice(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (res.ok && data.url) {
        window.location.assign(data.url);
        return; // stay "pending" while the browser leaves for Stripe
      }
      setPending(false);
      if (res.status === 409) {
        setDayTaken(true);
        setFields((f) => ({ ...f, date: "" }));
        setTouched((t) => ({ ...t, date: true }));
        goTo(1);
      } else if (res.status === 422) {
        showFirstProblem(validateBooking(fields));
        setNotice("Something in the booking needs another look. Check the marked fields and try again.");
      } else {
        setStopped(res.status === 503 ? "not-connected" : "failed");
        requestAnimationFrame(() => stoppedRef.current?.focus());
      }
    } catch {
      setPending(false);
      setStopped("failed");
      requestAnimationFrame(() => stoppedRef.current?.focus());
    }
  }

  function clearAll() {
    setFields(emptyBooking);
    setTouched({});
    setStopped(null);
    setNotice(null);
    setDayTaken(false);
    setRestored(false);
    setStep(0);
  }

  const summary: [string, string][] = [
    [fields.services.length > 1 ? "Services" : "Service", [service, size].filter(Boolean).join(", ")],
    ...(fields.addOns.length ? ([["Add-ons", fields.addOns.join(", ")]] as [string, string][]) : []),
    ["Listed price", listed ? `${listed}${extras}` : "Josh will quote it"],
    ["Day", fields.date ? `${longDate(fields.date)}${fields.time ? `, starting ${fields.time}` : ""}` : ""],
    ["Due now", `${deposit} deposit, taken off the price`],
  ];

  /* ── The payment page could not be opened ─────────────────── */
  if (stopped) {
    return (
      <div ref={stoppedRef} tabIndex={-1} role="status" className="border-t border-paper pt-8 focus:outline-none">
        <h3 className="display display-lg text-paper">No payment was taken.</h3>
        <p className="mt-5 max-w-[46ch] text-[1.0625rem] leading-[1.5] text-paper/70">
          {stopped === "not-connected"
            ? "Card payments are not connected on this preview yet, so the day is not held and Josh has not received this. To book now, send him the details by email or call."
            : "The payment page could not be opened, so nothing was charged and the day is not held. Try again in a minute, or send Josh the details by email."}
        </p>

        <dl className="mt-8 border-t border-paper/25 text-[0.9375rem]">
          {(
            [
              ["Name", fields.name],
              ["Email", fields.email],
              ["Phone", fields.phone || "Not given"],
              ["Vehicle", `${fields.vehicle} (${size})`],
              ["Services", service],
              ["Add-ons", fields.addOns.join(", ") || "None"],
              ["Listed price", listed ? `${listed}${extras}` : "To be quoted"],
              ["Day", longDate(fields.date)],
              ["Start time", fields.time],
              ["Location", fields.location],
              ["Details", fields.details || "None"],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-paper/25 py-3">
              <dt className="text-paper/70">{k}</dt>
              <dd className="break-words text-paper">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
          <a href={bookingMailto(fields)} className="btn-rake inline-flex h-12 items-center text-[0.9375rem]">
            Send by email instead
          </a>
          <button
            type="button"
            onClick={() => setStopped(null)}
            className="text-[0.9375rem] text-paper underline decoration-current/35 underline-offset-4 hover:decoration-current"
          >
            {stopped === "failed" ? "Try again" : "Edit details"}
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="text-[0.9375rem] text-paper/70 underline decoration-current/35 underline-offset-4 hover:decoration-current"
          >
            Clear form
          </button>
        </div>
      </div>
    );
  }

  /* ── The form ─────────────────────────────────────────────── */
  const field = (
    name: "name" | "email" | "phone" | "vehicle" | "location",
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement>,
    optional = false,
  ) => {
    const error = show(name);
    return (
      <div>
        <label htmlFor={`q-${name}`} className="flex justify-between text-[0.875rem] text-paper/70">
          <span>{label}</span>
          {optional && <span>Optional</span>}
        </label>
        <input
          id={`q-${name}`}
          name={name}
          value={fields[name]}
          onChange={set(name)}
          onBlur={blur(name)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `q-${name}-err` : undefined}
          className={inputClass}
          {...props}
        />
        {error && (
          <p id={`q-${name}-err`} className="mt-2 text-[0.875rem] text-alert">
            {error}
          </p>
        )}
      </div>
    );
  };

  const tick = (name: "acknowledged" | "agreed", lead: string, body: string) => {
    const error = show(name);
    return (
      <div>
        <label className="flex cursor-pointer items-start gap-4">
          <input
            type="checkbox"
            name={name}
            checked={fields[name] === "yes"}
            onChange={(e) => choose(name, e.target.checked ? "yes" : "")}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `q-${name}-err` : undefined}
            className="tick mt-0.5"
          />
          <span className="text-[0.9375rem] leading-[1.5] text-paper/80">
            <span className="font-medium text-paper">{lead}</span> {body}
          </span>
        </label>
        {error && (
          <p id={`q-${name}-err`} className="mt-2 pl-9 text-[0.875rem] text-alert">
            {error}
          </p>
        )}
      </div>
    );
  };

  const serviceError = show("services");
  const sizeError = show("size");
  const dateError = show("date");
  const last = step === STEPS.length - 1;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate>
      {notice && (
        <p className="mb-8 border border-amber/60 px-4 py-3 text-[0.9375rem] text-paper" role="status">
          {notice}
        </p>
      )}
      {restored && !notice && (
        <p className="label mb-8 flex flex-wrap justify-between gap-3 border border-paper/20 px-4 py-3 text-paper/70" role="status">
          <span>Picked up where you left off.</span>
          <button type="button" onClick={clearAll} className="underline underline-offset-4 hover:text-paper">
            Start over
          </button>
        </p>
      )}

      {/* Where you are. Earlier steps can be reopened. */}
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.875rem]">
        {STEPS.map((st, i) => (
          <li key={st.title} className="flex items-center gap-3">
            {i > 0 && <span aria-hidden className={`h-px w-4 sm:w-9 ${i <= step ? "bg-amber" : "bg-paper/25"}`} />}
            <button
              type="button"
              disabled={i > step}
              aria-current={i === step ? "step" : undefined}
              onClick={() => goTo(i)}
              className={`tap whitespace-nowrap transition-colors duration-300 ${
                i === step
                  ? "text-paper"
                  : i < step
                    ? "text-paper/70 underline decoration-paper/30 underline-offset-4 hover:text-paper"
                    : "text-paper/40"
              }`}
            >
              <span className="tabular-nums">{i + 1}.</span> {st.title}
            </button>
          </li>
        ))}
      </ol>

      <div key={step} className="settle mt-9 flex flex-col gap-9">
        <h3 ref={stepHeading} tabIndex={-1} className="display display-md text-paper focus:outline-none">
          {STEPS[step].heading}
        </h3>

        {step === 0 && (
          <>
            <fieldset aria-describedby={serviceError ? "q-services-err" : "q-services-hint"}>
              <legend className="flex w-full justify-between text-[0.875rem] text-paper/70">
                <span>Services</span>
                <span id="q-services-hint">Choose one or more</span>
              </legend>
              <div className="mt-3 grid grid-cols-2 gap-px border border-paper/20 bg-paper/20">
                {quoteServiceOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className={`${choiceClass} ${opt.value === "not-sure" && quoteServiceOptions.length % 2 === 1 ? "col-span-2" : ""}`}
                  >
                    <input
                      type="checkbox"
                      name="services"
                      value={opt.value}
                      checked={fields.services.includes(opt.value)}
                      onChange={() => toggleService(opt.value)}
                      className="sr-only"
                    />
                    {opt.label}
                    {opt.from && <span className="mt-0.5 text-[0.8125rem] font-normal opacity-70">{opt.from}</span>}
                  </label>
                ))}
              </div>
              {serviceError && (
                <p id="q-services-err" className="mt-2 text-[0.875rem] text-alert">
                  {serviceError}
                </p>
              )}
            </fieldset>

            <fieldset aria-describedby={sizeError ? "q-size-err" : "q-price"}>
              <legend className="text-[0.875rem] text-paper/70">Vehicle size</legend>
              <div className="mt-3 grid grid-cols-3 gap-px border border-paper/20 bg-paper/20">
                {sizes.map((opt) => (
                  <label key={opt.value} className={`${choiceClass} items-center`}>
                    <input
                      type="radio"
                      name="size"
                      value={opt.value}
                      checked={fields.size === opt.value}
                      onChange={(e) => choose("size", e.target.value as Size)}
                      className="sr-only"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
              {sizeError && (
                <p id="q-size-err" className="mt-2 text-[0.875rem] text-alert">
                  {sizeError}
                </p>
              )}
              <p id="q-price" aria-live="polite" className="mt-3 min-h-[1.5em] text-[0.9375rem] leading-[1.5] text-paper/70">
                {priced && listed ? (
                  <>
                    <span className="text-paper">
                      {service}, {size}: {listed}
                    </span>{" "}
                    on the price list ({priced.basis}). {site.policies.condition}{" "}
                    <TextLink href="/services" className="text-paper/70">
                      See every price
                    </TextLink>
                  </>
                ) : fields.services.includes("not-sure") ? (
                  <>
                    Not sure which service? Book the day and Josh will recommend one.{" "}
                    <TextLink href="/services" className="text-paper/70">
                      See every price
                    </TextLink>
                  </>
                ) : (
                  "Choose your services and a size to see the price."
                )}
              </p>
            </fieldset>

            <details className="group border-y border-paper/20">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[0.9375rem] text-paper [&::-webkit-details-marker]:hidden">
                <span>
                  Add-ons <span className="text-paper/60">(optional)</span>
                </span>
                <span className="text-[0.875rem] text-paper/70">
                  {fields.addOns.length ? `${fields.addOns.length} chosen` : ""}
                  <span aria-hidden className="ml-3 inline-block transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </span>
              </summary>
              <ul className="settle pb-4">
                {addOns.map((a) => (
                  <li key={a.name}>
                    <label className="flex cursor-pointer items-start gap-4 py-2.5 text-[0.9375rem] text-paper/80">
                      <input
                        type="checkbox"
                        name="addOns"
                        value={a.name}
                        checked={fields.addOns.includes(a.name)}
                        onChange={() => toggleAddOn(a.name)}
                        className="tick mt-0.5"
                      />
                      <span className="flex-1">
                        {a.name}
                        {a.note && <span className="text-paper/55"> ({a.note.toLowerCase()})</span>}
                      </span>
                      <span className="meta whitespace-nowrap text-paper">{a.price}</span>
                    </label>
                  </li>
                ))}
                <li className="pt-2 text-[0.875rem] text-paper/60">{addOnsNote}</li>
              </ul>
            </details>

            {field("vehicle", "Vehicle year, make and model", { placeholder: "2021 Mazda CX-5", required: true })}

            <div>
              <label htmlFor="q-details" className="flex justify-between text-[0.875rem] text-paper/70">
                <span>Anything Josh should know</span>
                <span>Optional</span>
              </label>
              <textarea
                id="q-details"
                name="details"
                rows={3}
                maxLength={490}
                value={fields.details}
                onChange={set("details")}
                placeholder="Condition, stains, pet hair, add-ons you want"
                className={`${inputClass} resize-y`}
              />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div>
              <p id="q-date-label" className="flex justify-between text-[0.875rem] text-paper/70">
                <span>Day</span>
                <span>{fields.date ? formatDate(fields.date) : "One vehicle per day"}</span>
              </p>
              <DatePicker
                value={fields.date}
                onChange={(d) => {
                  setDayTaken(false);
                  choose("date", d);
                }}
                invalid={Boolean(dateError)}
                describedBy={dateError ? "q-date-err" : "q-date-label"}
              />
              {dateError && (
                <p id="q-date-err" className="mt-2 text-[0.875rem] text-alert">
                  {dateError}
                </p>
              )}
              <p className="mt-3 text-[0.875rem] leading-[1.5] text-paper/70">
                The day is held once the {deposit} deposit is paid in the next step.
              </p>
            </div>
            <fieldset aria-describedby={show("time") ? "q-time-err" : undefined}>
              <legend className="text-[0.875rem] text-paper/70">Start time</legend>
              <div className="mt-3 grid grid-cols-3 gap-px border border-paper/20 bg-paper/20">
                {site.booking.startTimes.map((t) => (
                  <label key={t} className={`${choiceClass} items-center`}>
                    <input
                      type="radio"
                      name="time"
                      value={t}
                      checked={fields.time === t}
                      onChange={(e) => choose("time", e.target.value)}
                      className="sr-only"
                    />
                    {t}
                  </label>
                ))}
              </div>
              {show("time") && (
                <p id="q-time-err" className="mt-2 text-[0.875rem] text-alert">
                  {show("time")}
                </p>
              )}
            </fieldset>
            <div>
              {field("location", "Where the vehicle will be", {
                placeholder: "Street address or ZIP code",
                autoComplete: "street-address",
                required: true,
              })}
              <p className="mt-3 text-[0.875rem] leading-[1.5] text-paper/70">{policy.travel}</p>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="grid gap-9 sm:grid-cols-2">
              {field("name", "Name", { autoComplete: "name", required: true })}
              {field("phone", "Phone", { type: "tel", autoComplete: "tel", inputMode: "tel" }, true)}
              <div className="sm:col-span-2">
                {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email", required: true })}
              </div>
            </div>

            <dl className="border-t border-paper/25 text-[0.9375rem]">
              {summary.map(([k, v], i) => (
                <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-paper/25 py-3">
                  <dt className="text-paper/70">{k}</dt>
                  <dd className={i === summary.length - 1 ? "font-medium text-paper" : "text-paper"}>{v}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-col gap-6">
              {tick("acknowledged", "I will empty the vehicle before the appointment.", policy.cleanOut)}
              {tick("agreed", "I agree to the deposit terms.", `${policy.deposit} ${policy.moving}`)}
            </div>
          </>
        )}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
        <button type="submit" disabled={pending} className="btn-rake inline-flex h-[3.25rem] items-center text-[0.9375rem]">
          {last ? (pending ? "Opening secure payment…" : `Pay ${deposit} deposit`) : "Continue"}
        </button>
        {step > 0 && (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            className="tap text-[0.9375rem] text-paper/70 underline decoration-paper/30 underline-offset-4 transition-colors duration-300 hover:text-paper"
          >
            Back
          </button>
        )}
      </div>
      {last && (
        <p className="label mt-6 max-w-[54ch] text-paper/60">
          You pay on a secure page run by Stripe; this site never sees your card. Only the {deposit} deposit is
          charged. Josh confirms the details and the final price with you.
        </p>
      )}
    </form>
  );
}
