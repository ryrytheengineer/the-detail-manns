import type { Metadata } from "next";
import { site } from "@/config/site";
import { addOns, addOnsNote, fullDetail, maintenance, premium, services } from "@/data/services";
import { Action, TextLink } from "@/components/Action";
import { Photo } from "@/components/Photo";
import { Policies } from "@/components/Policies";
import { PriceTable } from "@/components/PriceTable";

export const metadata: Metadata = {
  title: "Services and prices",
  description:
    "Interior detailing, exterior detailing, paint correction, ceramic coating and maintenance plans from The Detail Manns, with the full price list by vehicle size.",
};

function Included({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-[0.875rem] font-medium">{title}</h3>
      <ul className="mt-3 grid gap-x-8 gap-y-1.5 text-[0.9375rem] text-silver sm:grid-cols-2">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <>
      <section className="bg-ink pb-16 pt-36 md:pb-24 md:pt-48">
        <div className="gutter grid gap-8 md:grid-cols-12 md:items-end">
          <h1 className="display display-hero text-paper md:col-span-8">The work, and what it costs.</h1>
          <p className="lead max-w-[38ch] text-silver md:col-span-4">
            Every price, by vehicle size. {site.policies.condition} There is a {site.policies.minimum.charge}{" "}
            minimum mobile service charge. Booking takes a ${site.deposit.amount} deposit, which comes off the price.
          </p>
        </div>
      </section>

      {services.map((service, i) => (
        <section
          key={service.slug}
          id={service.slug}
          className={`room-sm bg-graphite text-paper ${i ? "border-t border-line" : ""}`}
        >
          <div className="gutter grid gap-x-12 gap-y-12 md:grid-cols-12">
            <div className={`md:col-span-5 ${i % 2 ? "md:order-2 md:col-start-8" : ""}`}>
              <div className="grain relative aspect-[4/5] overflow-hidden bg-ink">
                <Photo slot={service.photo} sizes="(min-width: 768px) 42vw, 100vw" />
              </div>
            </div>

            <div className={`md:col-span-6 ${i % 2 ? "md:order-1 md:col-start-1" : "md:col-start-7"}`}>
              <h2 className="display display-xl">{service.name}</h2>
              <p className="lead mt-6 max-w-[46ch] text-silver">{service.body}</p>

              <div className="mt-10 flex flex-col gap-10">
                <PriceTable caption={`${service.name} prices`} rates={service.rates} />
                {service.includes && <Included {...service.includes} />}
              </div>

              <Action href={`/contact?service=${service.slug}#quote`} variant="solid-light" className="mt-10">
                Book this service
              </Action>
            </div>
          </div>
        </section>
      ))}

      <section id={fullDetail.slug} className="room-sm border-t border-line bg-graphite text-paper">
        <div className="gutter grid gap-x-12 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="display display-lg">Inside and out, together.</h2>
            <p className="mt-6 max-w-[40ch] text-silver">
              The full detail combines interior and exterior in one visit. Need something that is not listed?{" "}
              <TextLink href={`mailto:${site.email}`} className="text-paper">
                Ask Josh
              </TextLink>
              .
            </p>
          </div>
          <div className="flex flex-col gap-10 md:col-span-6 md:col-start-7">
            <PriceTable caption="Full detail prices" rates={fullDetail.rates} />
            <Included {...fullDetail.includes} />
            <Action href={`/contact?service=${fullDetail.slug}#quote`} variant="solid-light" className="self-start">
              Book a full detail
            </Action>
          </div>
        </div>
      </section>

      <section id={premium.slug} className="room-sm border-t border-line bg-graphite text-paper">
        <div className="gutter grid gap-x-12 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="display display-lg">{premium.name}.</h2>
            <p className="mt-6 max-w-[40ch] text-silver">
              The full detail, taken further: the paint decontaminated and clayed, then sealed, with the trim
              protected and the leather conditioned.
            </p>
          </div>
          <div className="flex flex-col gap-10 md:col-span-6 md:col-start-7">
            <PriceTable caption="Premium Detail & Protection prices" rates={premium.rates} />
            <Included {...premium.includes} />
            <Action href={`/contact?service=${premium.slug}#quote`} variant="solid-light" className="self-start">
              Book Premium Detail & Protection
            </Action>
          </div>
        </div>
      </section>

      <section id={maintenance.slug} className="room-sm border-t border-line bg-graphite text-paper">
        <div className="gutter grid gap-x-12 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="display display-lg">Maintenance plans.</h2>
            <p className="mt-6 max-w-[40ch] text-silver">
              Regular visits that keep a detailed car that way, priced per visit. Maintenance is a lighter service
              than a full detail, and every plan starts with one. {maintenance.perks.join(", ")}. {maintenance.scope}
            </p>
            <p className="mt-4 max-w-[40ch] text-silver">
              Running more than one vehicle for a business?{" "}
              <TextLink href="/fleet" className="text-paper">
                Fleet detailing
              </TextLink>{" "}
              comes with volume discounts.
            </p>
          </div>
          <div className="flex flex-col gap-10 md:col-span-6 md:col-start-7">
            <PriceTable caption="Maintenance plan prices, per visit" rates={maintenance.plans} />
            <Included {...maintenance.includes} />
            <div>
              <h3 className="text-[0.875rem] font-medium">How the plans work</h3>
              <ul className="mt-3 flex max-w-[52ch] flex-col gap-1.5 text-[0.9375rem] text-silver">
                {maintenance.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <Action href={`/contact?service=${fullDetail.slug}#quote`} variant="solid-light" className="self-start">
              Book the first full detail
            </Action>
          </div>
        </div>
      </section>

      <section id="add-ons" className="room-sm border-t border-line bg-graphite text-paper">
        <div className="gutter grid gap-x-12 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="display display-lg">Add-ons.</h2>
            <p className="mt-6 max-w-[40ch] text-silver">
              {addOnsNote} Extras can be added to any detail; mention the ones you want when you book. Prices are
              starting prices or ranges.
            </p>
          </div>
          <table className="w-full border-collapse self-start text-left text-[0.9375rem] md:col-span-6 md:col-start-7">
            <caption className="sr-only">Add-on prices</caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Add-on</th>
                <th scope="col">Price</th>
              </tr>
            </thead>
            <tbody className="border-t border-line">
              {addOns.map((a) => (
                <tr key={a.name} className="border-b border-line align-baseline">
                  <th scope="row" className="py-3.5 pr-4 font-normal">
                    {a.name}
                    {a.note && <span className="text-silver"> ({a.note.toLowerCase()})</span>}
                  </th>
                  <td className="meta whitespace-nowrap py-3.5 text-right">{a.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="room-sm border-t border-line bg-graphite text-paper">
        <div className="gutter grid gap-x-12 gap-y-10 md:grid-cols-12">
          <h2 className="display display-lg md:col-span-5">Before you book.</h2>
          <div className="md:col-span-6 md:col-start-7">
            <Policies />
          </div>
        </div>
      </section>
    </>
  );
}
