"use client";

import { useState } from "react";
import { site } from "@/config/site";
import { fleet } from "@/data/services";

const inputClass =
  "block w-full border-0 border-b border-paper/25 bg-transparent px-0 py-3 text-[1.0625rem] text-paper placeholder:text-paper/40 transition-colors duration-300 focus:border-amber focus:outline-none aria-[invalid=true]:border-alert";
const choiceClass =
  "relative flex min-h-[3.25rem] cursor-pointer items-center bg-graphite px-3 py-2.5 text-[0.9375rem] leading-snug text-paper/70 transition-colors duration-200 hover:text-paper has-[:checked]:bg-amber has-[:checked]:font-medium has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-[1.5px] has-[:focus-visible]:outline-offset-[-4px] has-[:focus-visible]:outline-amber sm:px-4";

const types = ["Cars", "SUVs", "Trucks", "Vans", "Other"];
const frequencies = ["One-time", "Weekly", "Monthly", "Quarterly", "Not sure yet"];

type Fields = {
  company: string;
  name: string;
  email: string;
  phone: string;
  count: string;
  types: string[];
  frequency: string;
  location: string;
  details: string;
};

const empty: Fields = {
  company: "",
  name: "",
  email: "",
  phone: "",
  count: "",
  types: [],
  frequency: "",
  location: "",
  details: "",
};

/**
 * A fleet quote request. No deposit: fleets are priced to order, so this
 * opens the visitor's own mail app with the request written out, addressed
 * to Josh. Nothing is sent by the site.
 */
export function FleetQuoteForm() {
  const [f, setF] = useState<Fields>(empty);
  const [tried, setTried] = useState(false);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((v) => ({ ...v, [k]: e.target.value }));
  const toggleType = (t: string) =>
    setF((v) => ({ ...v, types: v.types.includes(t) ? v.types.filter((x) => x !== t) : [...v.types, t] }));

  const errors: Partial<Record<keyof Fields, string>> = {};
  if (!f.name.trim()) errors.name = "Please add your name.";
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) errors.email = "Please add an email Josh can reply to.";
  if (!f.count) errors.count = "Please choose how many vehicles.";
  const err = (k: keyof Fields) => (tried ? errors[k] : undefined);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (Object.keys(errors).length) return;
    const lines = [
      f.company ? `Company: ${f.company}` : null,
      `Name: ${f.name}`,
      `Email: ${f.email}`,
      f.phone ? `Phone: ${f.phone}` : null,
      `Number of vehicles: ${f.count}`,
      f.types.length ? `Vehicle types: ${f.types.join(", ")}` : null,
      f.frequency ? `How often: ${f.frequency}` : null,
      f.location ? `Where the vehicles are: ${f.location}` : null,
      "",
      f.details || "(No additional details)",
    ].filter((l) => l !== null);
    const subject = `Fleet quote request${f.company ? `: ${f.company}` : ""}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      lines.join("\n"),
    )}`;
  };

  const text = (k: "company" | "name" | "email" | "phone" | "location", label: string, props: React.InputHTMLAttributes<HTMLInputElement>, optional = false) => (
    <div>
      <label htmlFor={`f-${k}`} className="flex justify-between text-[0.875rem] text-paper/70">
        <span>{label}</span>
        {optional && <span>Optional</span>}
      </label>
      <input
        id={`f-${k}`}
        value={f[k]}
        onChange={set(k)}
        aria-invalid={err(k) ? true : undefined}
        aria-describedby={err(k) ? `f-${k}-err` : undefined}
        className={inputClass}
        {...props}
      />
      {err(k) && (
        <p id={`f-${k}-err`} className="mt-2 text-[0.875rem] text-alert">
          {err(k)}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      <div className="grid gap-8 sm:grid-cols-2">
        {text("company", "Company", { autoComplete: "organization" }, true)}
        {text("name", "Your name", { autoComplete: "name" })}
        {text("email", "Email", { type: "email", autoComplete: "email" })}
        {text("phone", "Phone", { type: "tel", autoComplete: "tel" }, true)}
      </div>

      <fieldset aria-describedby={err("count") ? "f-count-err" : undefined}>
        <legend className="text-[0.875rem] text-paper/70">Number of vehicles</legend>
        <div className="mt-3 grid grid-cols-2 gap-px bg-paper/15 p-px sm:grid-cols-4">
          {fleet.discounts.map((d) => (
            <label key={d.vehicles} className={`${choiceClass} flex-col !items-start justify-center`}>
              <input
                type="radio"
                name="count"
                value={d.vehicles}
                checked={f.count === d.vehicles}
                onChange={() => setF((v) => ({ ...v, count: d.vehicles }))}
                className="sr-only"
              />
              {d.vehicles}
              <span className="mt-0.5 text-[0.8125rem] font-normal opacity-70">{d.discount}</span>
            </label>
          ))}
        </div>
        {err("count") && (
          <p id="f-count-err" className="mt-2 text-[0.875rem] text-alert">
            {err("count")}
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend className="flex w-full justify-between text-[0.875rem] text-paper/70">
          <span>Vehicle types</span>
          <span>Optional</span>
        </legend>
        <div className="mt-3 grid grid-cols-3 gap-px bg-paper/15 p-px sm:grid-cols-5">
          {types.map((t) => (
            <label key={t} className={`${choiceClass} ${t === "Other" ? "col-span-2 sm:col-span-1" : ""}`}>
              <input type="checkbox" checked={f.types.includes(t)} onChange={() => toggleType(t)} className="sr-only" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="flex w-full justify-between text-[0.875rem] text-paper/70">
          <span>How often</span>
          <span>Optional</span>
        </legend>
        <div className="mt-3 grid grid-cols-2 gap-px bg-paper/15 p-px sm:grid-cols-5">
          {frequencies.map((q) => (
            <label key={q} className={`${choiceClass} ${q === "Not sure yet" ? "col-span-2 sm:col-span-1" : ""}`}>
              <input
                type="radio"
                name="frequency"
                value={q}
                checked={f.frequency === q}
                onChange={() => setF((v) => ({ ...v, frequency: q }))}
                className="sr-only"
              />
              {q}
            </label>
          ))}
        </div>
      </fieldset>

      {text("location", "Where the vehicles are kept", { autoComplete: "street-address", placeholder: "City or address" }, true)}

      <div>
        <label htmlFor="f-details" className="flex justify-between text-[0.875rem] text-paper/70">
          <span>Anything else</span>
          <span>Optional</span>
        </label>
        <textarea
          id="f-details"
          rows={3}
          value={f.details}
          onChange={set("details")}
          placeholder="Makes and models, condition, timing"
          className={`${inputClass} resize-y`}
        />
      </div>

      <div className="flex flex-col gap-3">
        <button type="submit" className="btn-rake inline-flex h-14 items-center justify-center self-start text-base">
          Request a custom fleet quote
        </button>
        <p className="max-w-[52ch] text-[0.8125rem] text-paper/60">
          This opens your email app with the request written out, addressed to {site.email}. No deposit is taken
          for fleet quotes.
        </p>
      </div>
    </form>
  );
}
