import type { Metadata } from "next";
import { site } from "@/config/site";
import { fleet, fullDetail, maintenance, type Rate } from "@/data/services";
import { FleetQuoteForm } from "@/components/FleetQuoteForm";
import { RawPhoto } from "@/components/Photo";
import { PriceTable } from "@/components/PriceTable";

export const metadata: Metadata = {
  title: "Fleet detailing",
  description: `Mobile detailing for commercial vehicles, company cars, work trucks and vans from ${site.name}, with volume discounts and weekly, monthly or quarterly maintenance programs.`,
};

/** The maintenance programs, with the standard full detail below them for reference. */
const programRates: Rate[] = [
  ...maintenance.plans,
  { ...fullDetail.rates[0], name: "Standard full detail", note: "For reference. Required once before a program starts" },
];

export default function FleetPage() {
  return (
    <>
      <section className="bg-ink pb-16 pt-36 md:pb-24 md:pt-48">
        <div className="gutter grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="label text-amber">Fleet detailing</p>
            <h1 className="display display-hero mt-5 text-paper">Keep your fleet clean, protected and professional.</h1>
            <p className="lead mt-8 max-w-[46ch] text-silver">
              {site.name} provides mobile detailing for commercial vehicles, company cars, work trucks and vans. We
              offer customized cleaning packages, flexible scheduling and volume-based discounts to keep your business
              looking its best.
            </p>
            <a href="#fleet-quote" className="btn-rake mt-10 inline-flex h-12 items-center text-[0.9375rem]">
              Request a custom fleet quote
            </a>
          </div>
          <figure className="md:col-span-3 md:col-start-10">
            <div className="relative aspect-[4/5] overflow-hidden bg-graphite">
              <RawPhoto
                src="/images/van-front.jpg"
                alt="The Detail Manns van, black with amber and white striping"
                sizes="(min-width: 768px) 25vw, 100vw"
                position="50% 55%"
              />
            </div>
            <figcaption className="label mt-3 text-silver">We come to your lot</figcaption>
          </figure>
        </div>
      </section>

      <section id="volume" className="room-sm bg-graphite text-paper">
        <div className="gutter grid gap-x-12 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="display display-lg">The more vehicles, the more you save.</h2>
            <p className="mt-6 max-w-[40ch] text-silver">{fleet.pricingNote}</p>
          </div>
          <div className="flex flex-col gap-4 md:col-span-6 md:col-start-7">
            <table className="w-full border-collapse text-left text-[0.9375rem]">
              <caption className="sr-only">Fleet volume discounts</caption>
              <thead>
                <tr className="border-b border-line text-[0.8125rem] text-silver">
                  <th scope="col" className="py-2.5 pr-4 font-normal">
                    Fleet size
                  </th>
                  <th scope="col" className="py-2.5 text-right font-normal">
                    Discount
                  </th>
                </tr>
              </thead>
              <tbody>
                {fleet.discounts.map((d) => (
                  <tr key={d.vehicles} className="border-b border-line align-baseline">
                    <th scope="row" className="py-3.5 pr-4 font-normal">
                      {d.vehicles}
                    </th>
                    <td className="meta whitespace-nowrap py-3.5 text-right text-paper">{d.discount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[0.8125rem] text-silver">{site.policies.condition}</p>
          </div>
        </div>
      </section>

      <section id={maintenance.slug} className="room-sm border-t border-line bg-graphite text-paper">
        <div className="gutter grid gap-x-12 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="display display-lg">Stay clean year-round and save.</h2>
            <p className="mt-6 max-w-[40ch] text-silver">
              Keep your vehicles looking their best with scheduled maintenance detailing. Choose weekly, biweekly,
              monthly or quarterly service at discounted rates.
            </p>
            <ul className="mt-8 flex flex-col gap-2 text-[0.9375rem]">
              {maintenance.perks.map((p) => (
                <li key={p} className="flex items-center gap-3">
                  <span aria-hidden className="h-px w-4 bg-amber" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-8 md:col-span-6 md:col-start-7">
            <PriceTable caption="Maintenance program prices, per vehicle, per visit" rates={programRates} />
            <p className="max-w-[52ch] text-[0.9375rem] text-silver">
              An initial full detail is required to qualify. Pricing varies by vehicle size and condition. Prices are
              per vehicle, per visit, before any fleet discount.
            </p>
          </div>
        </div>
      </section>

      <section id="fleet-quote" className="room border-t border-line bg-graphite">
        <div className="gutter grid gap-x-8 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="display display-xl max-w-[12ch] text-paper">Request a custom fleet quote.</h2>
            <p className="lead mt-6 max-w-[36ch] text-silver">
              Tell us about your vehicles and how often you need them done. Josh will put together a package and a
              price for your fleet.
            </p>
            <p className="mt-10 text-[0.9375rem] text-silver">Rather talk it through?</p>
            <p className="mt-2 flex flex-col gap-1">
              {site.phone.verified && site.phone.value && (
                <a
                  href={site.phoneHref}
                  className="tap wide self-start text-[1.375rem] text-paper underline decoration-paper/25 underline-offset-[0.25em] transition-[text-decoration-color] duration-300 hover:decoration-paper"
                >
                  {site.phone.value}
                </a>
              )}
              <a
                href={`mailto:${site.email}?subject=${encodeURIComponent("Fleet detailing")}`}
                className="tap self-start text-paper underline decoration-paper/25 underline-offset-[0.3em] transition-[text-decoration-color] duration-300 hover:decoration-paper"
              >
                {site.email}
              </a>
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <FleetQuoteForm />
          </div>
        </div>
      </section>
    </>
  );
}
