import { site } from "@/config/site";
import { Policies } from "./Policies";
import { QuoteForm } from "./QuoteForm";
import { TextLink } from "./Action";
import { SectionHeader } from "./SectionHeader";

export function QuoteSection({ heading = "Tell Josh about the car." }: { heading?: string }) {
  return (
    <section id="quote" className="bg-graphite py-24 md:py-32">
      <div className="gutter">
        <SectionHeader label="Book" meta="Free quote" tone="paint" />
      </div>
      <div className="gutter mt-10 grid gap-x-12 gap-y-12 md:mt-14 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        <div className="lg:col-span-5">
          <h2 className="display display-lg max-w-[12ch] text-paper">{heading}</h2>
          <p className="mt-8 max-w-[36ch] text-[1.0625rem] leading-[1.5] text-paper/70">
            Quotes are free. Share the vehicle, what you want done and the day
            you would like. Josh replies with a price and confirms the day.
          </p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
          <QuoteForm />
        </div>
        <div className="lg:col-span-5 lg:row-start-2">
          <dl className="border-t border-paper/25 text-[0.9375rem]">
            <div className="flex justify-between gap-6 border-b border-paper/25 py-4">
              <dt className="text-paper/70">Email</dt>
              <dd>
                <TextLink href={`mailto:${site.email}`} className="text-paper">
                  {site.email}
                </TextLink>
              </dd>
            </div>
            {site.phone.verified && site.phone.value && (
              <div className="flex justify-between gap-6 border-b border-paper/25 py-4">
                <dt className="text-paper/70">Phone</dt>
                <dd>
                  <a href={site.phoneHref} className="tap text-paper underline decoration-current/35 underline-offset-[0.3em] hover:decoration-current">
                    {site.phone.value}
                  </a>
                </dd>
              </div>
            )}
            {site.serviceArea.verified && site.serviceArea.value && (
              <div className="flex justify-between gap-6 border-b border-paper/25 py-4">
                <dt className="text-paper/70">Service area</dt>
                <dd className="text-paper">{site.serviceArea.value}</dd>
              </div>
            )}
            {site.hours.verified && site.hours.value && (
              <div className="flex justify-between gap-6 border-b border-paper/25 py-4">
                <dt className="text-paper/70">Hours</dt>
                <dd className="text-paper">{site.hours.value}</dd>
              </div>
            )}
          </dl>
          <div className="mt-12">
            <Policies />
          </div>
        </div>
      </div>
    </section>
  );
}
