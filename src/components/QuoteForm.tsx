"use client";

import { useEffect, useRef, useState } from "react";
import { quoteServiceOptions } from "@/data/services";
import { site } from "@/config/site";
import { DatePicker, formatDate } from "./DatePicker";
import { policyText } from "./Policies";
import {
  inquiryMailto,
  submitInquiry,
  type Inquiry,
  type InquiryResult,
} from "@/lib/inquiry";

type Fields = Omit<Inquiry, "photoNames">;
type FieldName = keyof Fields;

const STORAGE_KEY = "tdm.quote.v2";
const empty: Fields = {
  name: "",
  email: "",
  phone: "",
  vehicle: "",
  service: "",
  date: "",
  location: "",
  details: "",
  acknowledged: "",
};
const policy = policyText();

function validate(f: Fields): Partial<Record<FieldName, string>> {
  const e: Partial<Record<FieldName, string>> = {};
  if (!f.name.trim()) e.name = "Enter your name.";
  if (!f.email.trim()) e.email = "Enter an email address so Josh can reply.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()))
    e.email = "That email address looks incomplete. Check it and try again.";
  if (f.phone.trim() && f.phone.replace(/\D/g, "").length < 10)
    e.phone = "Enter a 10-digit phone number, or leave this blank.";
  if (!f.vehicle.trim()) e.vehicle = "Enter the make and model, for example “2021 Mazda CX-5”.";
  if (!f.service) e.service = "Choose a service. “Not sure yet” is fine.";
  if (!f.date) e.date = "Choose an open day on the calendar.";
  if (!f.location.trim()) e.location = "Enter the address or ZIP code where the vehicle will be.";
  if (f.acknowledged !== "yes") e.acknowledged = "Tick the box to confirm the vehicle will be emptied first.";
  return e;
}

const inputClass =
  "block w-full border-0 border-b border-paper/25 bg-transparent px-0 py-3 text-[1.0625rem] text-paper placeholder:text-paper/40 transition-colors duration-300 focus:border-amber focus:outline-none aria-[invalid=true]:border-alert";

export function QuoteForm() {
  const [fields, setFields] = useState<Fields>(empty);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [photos, setPhotos] = useState<File[]>([]);
  const [result, setResult] = useState<InquiryResult | null>(null);
  const [pending, setPending] = useState(false);
  const [restored, setRestored] = useState(false);
  const loaded = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Restore saved progress and any ?service= preselection (browser only).
  useEffect(() => {
    let next: Fields = empty;
    let hadSaved = false;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        next = { ...empty, ...(JSON.parse(raw) as Partial<Fields>) };
        hadSaved = Object.values(next).some(Boolean);
      }
    } catch {
      /* storage unavailable: carry on without persistence */
    }
    const wanted = new URLSearchParams(window.location.search).get("service");
    if (wanted && quoteServiceOptions.some((o) => o.value === wanted)) {
      next = { ...next, service: wanted };
    }
    loaded.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage
    setFields(next);
    setRestored(hadSaved);
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fields));
    } catch {
      /* ignore */
    }
  }, [fields]);

  const errors = validate(fields);
  const show = (name: FieldName) => (touched[name] ? errors[name] : undefined);
  const set = (name: FieldName) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setFields((f) => ({ ...f, [name]: e.target.value }));
  const blur = (name: FieldName) => () => setTouched((t) => ({ ...t, [name]: true }));

  const inquiry: Inquiry = { ...fields, photoNames: photos.map((p) => p.name) };
  const serviceLabel =
    quoteServiceOptions.find((o) => o.value === fields.service)?.label ?? "";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ name: true, email: true, phone: true, vehicle: true, service: true, date: true, location: true, acknowledged: true });
    const firstInvalid = (Object.keys(errors) as FieldName[])[0];
    if (firstInvalid) {
      const selector =
        firstInvalid === "service"
          ? 'input[name="service"]'
          : firstInvalid === "date"
            ? "[data-day]:not(:disabled)"
            : `[name="${firstInvalid}"]`;
      const el = formRef.current?.querySelector<HTMLElement>(selector);
      el?.focus();
      return;
    }
    setPending(true);
    const res = await submitInquiry(inquiry);
    setPending(false);
    setResult(res);
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  function clearAll() {
    setFields(empty);
    setTouched({});
    setPhotos([]);
    setResult(null);
    setRestored(false);
  }

  /* ── After submit ─────────────────────────────────────────── */
  if (result) {
    const sent = result.delivered;
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="border-t border-paper pt-8 focus:outline-none">
        <h3 className="display display-lg text-paper">
          {sent ? "Request sent." : "Not sent. This is a local preview."}
        </h3>
        <p className="mt-5 max-w-[46ch] text-[1.0625rem] leading-[1.5] text-paper/70">
          {sent
            ? `Josh will reply to ${fields.email} to confirm ${formatDate(fields.date)}.`
            : "The form works, but it is not connected to anything yet, so Josh has not received this. Your details are saved in this browser only. To reach him now, send them by email."}
        </p>

        <dl className="mt-8 border-t border-paper/25 text-[0.9375rem]">
          {(
            [
              ["Name", fields.name],
              ["Email", fields.email],
              ["Phone", fields.phone || "Not given"],
              ["Vehicle", fields.vehicle],
              ["Service", serviceLabel],
              ["Requested day", formatDate(fields.date)],
              ["Location", fields.location],
              ["Details", fields.details || "None"],
              ["Photos", photos.length ? photos.map((p) => p.name).join(", ") : "None"],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-paper/25 py-3">
              <dt className="text-paper/70">{k}</dt>
              <dd className="break-words text-paper">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
          {!sent && (
            <a
              href={inquiryMailto(inquiry, serviceLabel)}
              className="inline-flex h-12 items-center bg-amber px-6 text-[0.9375rem] font-semibold text-ink transition-colors duration-300 hover:bg-amber-hi"
            >
              Send by email instead
            </a>
          )}
          <button type="button" onClick={() => setResult(null)} className="text-[0.9375rem] text-paper underline decoration-current/35 underline-offset-4 hover:decoration-current">
            Edit details
          </button>
          <button type="button" onClick={clearAll} className="text-[0.9375rem] text-paper/70 underline decoration-current/35 underline-offset-4 hover:decoration-current">
            Clear form
          </button>
        </div>
        {!sent && photos.length > 0 && (
          <p className="meta mt-5 text-paper/70">
            Photos are not attached automatically. Add them in your email app.
          </p>
        )}
      </div>
    );
  }

  /* ── The form ─────────────────────────────────────────────── */
  const field = (
    name: Exclude<FieldName, "service" | "details" | "date" | "acknowledged">,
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

  const serviceError = show("service");
  const dateError = show("date");
  const ackError = show("acknowledged");

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-9">
      {restored && (
        <p className="meta flex flex-wrap justify-between gap-3 border border-paper/25 px-4 py-3 text-paper/70" role="status">
          <span>Picked up where you left off.</span>
          <button type="button" onClick={clearAll} className="underline underline-offset-4 hover:text-paper">
            Start over
          </button>
        </p>
      )}

      <div className="grid gap-9 sm:grid-cols-2">
        {field("name", "Name", { autoComplete: "name", required: true })}
        {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email", required: true })}
        {field("phone", "Phone", { type: "tel", autoComplete: "tel", inputMode: "tel" }, true)}
        {field("vehicle", "Vehicle make and model", { placeholder: "2021 Mazda CX-5", required: true })}
      </div>

      <fieldset aria-describedby={serviceError ? "q-service-err" : undefined}>
        <legend className="text-[0.875rem] text-paper/70">Service</legend>
        <div className="mt-3 grid grid-cols-1 gap-px border border-paper/25 bg-paper/25 sm:grid-cols-2">
          {quoteServiceOptions.map((opt) => (
            <label
              key={opt.value}
              className="relative flex min-h-12 cursor-pointer items-center bg-graphite px-4 py-3 text-[0.9375rem] text-paper/70 transition-colors duration-200 hover:text-paper has-[:checked]:bg-amber has-[:checked]:font-medium has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-[1.5px] has-[:focus-visible]:outline-offset-[-4px] has-[:focus-visible]:outline-amber"
            >
              <input
                type="radio"
                name="service"
                value={opt.value}
                checked={fields.service === opt.value}
                onChange={(e) => {
                  setFields((f) => ({ ...f, service: e.target.value }));
                  setTouched((t) => ({ ...t, service: true }));
                }}
                className="sr-only"
              />
              {opt.label}
            </label>
          ))}
        </div>
        {serviceError && (
          <p id="q-service-err" className="mt-2 text-[0.875rem] text-alert">
            {serviceError}
          </p>
        )}
      </fieldset>

      <div>
        <p id="q-date-label" className="flex justify-between text-[0.875rem] text-paper/70">
          <span>Preferred day</span>
          <span>{fields.date ? formatDate(fields.date) : "One vehicle per day"}</span>
        </p>
        <DatePicker
          value={fields.date}
          onChange={(d) => {
            setFields((f) => ({ ...f, date: d }));
            setTouched((t) => ({ ...t, date: true }));
          }}
          invalid={Boolean(dateError)}
          describedBy={dateError ? "q-date-err" : "q-date-label"}
        />
        {dateError && (
          <p id="q-date-err" className="mt-2 text-[0.875rem] text-alert">
            {dateError}
          </p>
        )}
        <p className="mt-2 text-[0.875rem] leading-[1.5] text-paper/70">
          This is a request. Josh confirms the day when he replies with your quote.
        </p>
      </div>

      <div>
        {field("location", "Where the vehicle will be", {
          placeholder: "Street address or ZIP code",
          autoComplete: "street-address",
          required: true,
        })}
        <p className="mt-2 text-[0.875rem] leading-[1.5] text-paper/70">{policy.travel}</p>
      </div>

      <div>
        <label htmlFor="q-details" className="flex justify-between text-[0.875rem] text-paper/70">
          <span>Anything Josh should know</span>
          <span>Optional</span>
        </label>
        <textarea
          id="q-details"
          name="details"
          rows={4}
          value={fields.details}
          onChange={set("details")}
          placeholder="Condition, stains, pet hair, scratches, timing"
          className={`${inputClass} resize-y`}
        />
      </div>

      <div>
        <label htmlFor="q-photos" className="flex justify-between text-[0.875rem] text-paper/70">
          <span>Photos of the vehicle</span>
          <span>Optional</span>
        </label>
        <input
          id="q-photos"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setPhotos(Array.from(e.target.files ?? []).slice(0, 6))}
          className="mt-3 block w-full text-[0.9375rem] text-paper/70 file:mr-4 file:h-10 file:cursor-pointer file:border file:border-solid file:border-paper/25 file:bg-transparent file:px-4 file:text-[0.9375rem] file:text-paper hover:file:border-paper"
        />
        {photos.length > 0 && (
          <ul className="meta mt-3 flex flex-col gap-1 text-paper/70">
            {photos.map((p) => (
              <li key={p.name + p.size}>
                {p.name}, {(p.size / 1024 / 1024).toFixed(1)} MB
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-paper/25 pt-8">
        <label className="flex cursor-pointer items-start gap-4">
          <input
            type="checkbox"
            name="acknowledged"
            checked={fields.acknowledged === "yes"}
            onChange={(e) => {
              setFields((f) => ({ ...f, acknowledged: e.target.checked ? "yes" : "" }));
              setTouched((t) => ({ ...t, acknowledged: true }));
            }}
            aria-invalid={ackError ? true : undefined}
            aria-describedby={ackError ? "q-ack-err" : undefined}
            className="tick mt-0.5"
          />
          <span className="text-[0.9375rem] leading-[1.5] text-paper/85">
            <span className="font-medium text-paper">I will empty the vehicle before the appointment.</span>{" "}
            {policy.cleanOut}
          </span>
        </label>
        {ackError && (
          <p id="q-ack-err" className="mt-2 pl-9 text-[0.875rem] text-alert">
            {ackError}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-12 items-center bg-amber px-7 text-[0.9375rem] font-semibold text-ink transition-colors duration-300 hover:bg-amber-hi disabled:opacity-60"
        >
          {pending ? "Checking…" : "Request this day"}
        </button>
        <p className="meta max-w-[34ch] text-paper/70">
          Preview build. Nothing is sent yet. Email {site.email} to reach Josh today.
        </p>
      </div>
    </form>
  );
}
