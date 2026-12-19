"use client";

import { useState } from "react";
import { clips } from "@/data/clips";
import { fromPrice, maintenance, services, usd } from "@/data/services";
import { Action, TextLink } from "./Action";
import { Clip } from "./Clip";

const price = fromPrice;

/**
 * The four services as one list. Choosing a service opens it in place
 * (what it does, what it is, what it starts at, and the two ways on from
 * there) and puts a clip of that kind of work beside the list. On a phone
 * the clip sits inside the open service instead.
 */
export function ServiceSelector() {
  const [open, setOpen] = useState(0);
  const current = services[open];

  return (
    <section id="services" className="room bg-graphite text-paper">
      <div className="gutter grid gap-y-10 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-6">
          <h2 className="display display-xl max-w-[12ch]">Four kinds of work, all by hand.</h2>
          <p className="lead mt-6 max-w-[40ch] text-silver">
            Book one, or combine them. Every car arrives in a different state, so the work is adjusted to yours, and the price can go up with its condition.
          </p>

          <ul className="mt-12 border-t border-line lg:mt-16">
            {services.map((s, i) => {
              const on = i === open;
              return (
                <li key={s.slug} className="border-b border-line">
                  <h3>
                    <button
                      type="button"
                      id={`svc-${s.slug}`}
                      aria-expanded={on}
                      aria-controls={`svc-panel-${s.slug}`}
                      onClick={() => setOpen(i)}
                      className="group flex w-full items-baseline justify-between gap-6 py-5 text-left"
                    >
                      <span
                        className={`display display-lg transition-colors duration-300 ${
                          on ? "text-paper" : "text-paper/40 group-hover:text-paper/75"
                        }`}
                      >
                        {s.name}
                      </span>
                      <span className={`label shrink-0 transition-colors duration-300 ${on ? "text-paper" : "text-silver"}`}>
                        {price(s)}
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`svc-panel-${s.slug}`}
                    role="region"
                    aria-labelledby={`svc-${s.slug}`}
                    inert={!on}
                    className={`grid transition-[grid-template-rows] duration-700 ease-[var(--ease-weighted)] ${
                      on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-8">
                        <div className="grain relative mb-6 aspect-[5/4] overflow-hidden bg-ink lg:hidden">
                          {on && <Clip id={s.clip} className="object-[50%_62%]" />}
                        </div>
                        <p className="lead max-w-[44ch]">{s.summary}</p>
                        <p className="mt-3 max-w-[52ch] text-silver">{s.body}</p>
                        <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
                          <Action href={`/contact?service=${s.slug}#quote`} variant="solid-light">
                            Book this service
                          </Action>
                          <TextLink href={`/services#${s.slug}`}>Prices by vehicle size</TextLink>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 max-w-[46ch] text-[0.9375rem] text-silver">
            To keep a detailed car that way, there are weekly, biweekly, monthly and quarterly{" "}
            <TextLink href={`/services#${maintenance.slug}`} className="text-paper">
              maintenance plans
            </TextLink>{" "}
            from {usd(Math.min(...maintenance.plans.map((p) => p.sedan)))} a visit.
          </p>
        </div>

        <figure className="hidden lg:col-span-5 lg:col-start-8 lg:block">
          <div className="grain sticky top-28 aspect-[4/5] overflow-hidden bg-ink">
            <div key={current.slug} className="settle absolute inset-0">
              <Clip id={current.clip} />
            </div>
          </div>
          <figcaption className="label sr-only">{clips[current.clip].alt}</figcaption>
        </figure>
      </div>
    </section>
  );
}
