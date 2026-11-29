import type { Metadata } from "next";
import { site } from "@/config/site";
import { fullDetailRates, services, type Rate } from "@/data/services";
import { Action, TextLink } from "@/components/Action";
import { Photo } from "@/components/Photo";
import { Policies } from "@/components/Policies";

export const metadata: Metadata = {
  title: "Services and rates",
  description:
    "Interior detailing, exterior detailing, paint correction and ceramic coating from The Detail Manns, with published rates.",
};

function RateTable({ caption, rates }: { caption: string; rates: Rate[] }) {
  return (
    <table className="w-full border-collapse text-left text-[0.9375rem]">
      <caption className="label pb-3 text-left text-silver">{caption}</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Service</th>
          <th scope="col">Time</th>
          <th scope="col">Price</th>
        </tr>
      </thead>
      <tbody className="border-t border-line">
        {rates.map((r) => (
          <tr key={r.name} className="border-b border-line align-baseline">
            <th scope="row" className="py-3.5 pr-4 font-normal text-paper">
              {r.name}
            </th>
            <td className="meta hidden whitespace-nowrap py-3.5 pr-6 text-silver sm:table-cell">{r.duration}</td>
            <td className="meta whitespace-nowrap py-3.5 text-right text-paper">{r.price}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ServicesPage() {
  return (
    <>
      <section className="bg-ink pb-16 pt-40 md:pb-24 md:pt-56">
        <div className="gutter grid gap-8 md:grid-cols-12 md:items-end">
          <h1 className="display display-hero text-paper md:col-span-8">
            The work, and what it costs.
          </h1>
          <p className="max-w-[38ch] text-[1.0625rem] leading-[1.5] text-silver md:col-span-4">
            Rates are the ones published on the current booking page as of{" "}
            {site.ratesAsOf}. Size and condition can change a price, so a quote
            is always free.
          </p>
        </div>
      </section>

      {services.map((service, i) => (
        <section
          key={service.slug}
          id={service.slug}
          className="border-t border-line bg-ink py-20 md:py-28"
        >
          <div className="gutter grid gap-x-12 gap-y-12 md:grid-cols-12">
            <div className={`md:col-span-5 ${i % 2 ? "md:order-2 md:col-start-8" : ""}`}>
              <div className="relative aspect-[4/5] overflow-hidden bg-graphite">
                <Photo slot={service.photo} sizes="(min-width: 768px) 42vw, 100vw" />
              </div>
              <p className="meta mt-3 text-silver">Customer vehicle, photographed after a detail.</p>
            </div>

            <div className={`md:col-span-6 ${i % 2 ? "md:order-1 md:col-start-1" : "md:col-start-7"}`}>
              <p className="label tabular-nums text-silver">Service {String(i + 1).padStart(2, "0")}</p>
              <h2 className="display display-xl mt-3 text-paper">{service.name}</h2>
              <p className="mt-7 max-w-[46ch] text-[1.1875rem] leading-[1.5] tracking-[-0.01em] text-silver">
                {service.body}
              </p>

              <div className="mt-12 flex flex-col gap-10">
                {service.rates.length > 0 ? (
                  <RateTable caption="Rates" rates={service.rates} />
                ) : (
                  <p className="border-y border-line py-5 text-[0.9375rem] text-paper">
                    Quoted per vehicle. Ask for a quote and Josh will price
                    it for your car.
                  </p>
                )}
                {service.addOns && <RateTable caption="Add-ons" rates={service.addOns} />}
              </div>

              <Action href={`/contact?service=${service.slug}#quote`} className="mt-10">
                Request a quote
              </Action>
            </div>
          </div>
        </section>
      ))}

      <section className="border-t border-line bg-graphite py-20 md:py-28">
        <div className="gutter grid gap-x-12 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="display display-lg text-paper">Inside and out, together.</h2>
            <p className="mt-6 max-w-[40ch] text-[1.0625rem] leading-[1.5] text-silver">
              The full basic detail combines interior and exterior in one
              visit. Need something that is not listed?{" "}
              <TextLink href="/contact#quote" className="text-paper">
                Ask for a custom quote
              </TextLink>
              .
            </p>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <RateTable caption="Full detail" rates={fullDetailRates} />
            <Action href="/contact?service=full-detail#quote" className="mt-10">
              Request a quote
            </Action>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-ink py-20 md:py-28">
        <div className="gutter grid gap-x-12 gap-y-10 md:grid-cols-12">
          <h2 className="display display-lg text-paper md:col-span-5">Two things to know.</h2>
          <div className="md:col-span-6 md:col-start-7">
            <Policies tone="dark" />
          </div>
        </div>
      </section>
    </>
  );
}
