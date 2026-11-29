import { site } from "@/config/site";
import { Policies } from "./Policies";
import { QuoteForm } from "./QuoteForm";

/** Booking: the form, with the phone, the email and the booking terms beside it. */
export function QuoteSection({ heading = "Let’s talk about your vehicle." }: { heading?: string }) {
  return (
    <section id="quote" className="room bg-graphite">
      <div className="gutter grid gap-x-8 gap-y-12 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        <div className="lg:col-span-5">
          <h2 className="display display-xl max-w-[12ch] text-paper">{heading}</h2>
          <p className="lead mt-6 max-w-[36ch] text-silver">
            Tell us about your vehicle, desired services, and preferred date. Our team will provide a
            complimentary quote and confirm availability. A ${site.deposit.amount} deposit, taken off the price,
            holds your day.
          </p>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
          <QuoteForm />
        </div>

        <div className="lg:col-span-4 lg:row-start-2 lg:self-end">
          <p className="text-[0.9375rem] text-silver">Rather talk it through?</p>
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
              href={`mailto:${site.email}`}
              className="tap self-start text-paper underline decoration-paper/25 underline-offset-[0.3em] transition-[text-decoration-color] duration-300 hover:decoration-paper"
            >
              {site.email}
            </a>
          </p>
          {site.serviceArea.verified && site.serviceArea.value && (
            <p className="mt-3 text-[0.9375rem] text-silver">{site.serviceArea.value}</p>
          )}
          {site.hours.verified && site.hours.value && (
            <p className="mt-1 text-[0.9375rem] text-silver">{site.hours.value}</p>
          )}
          <div className="mt-10">
            <Policies />
          </div>
        </div>
      </div>
    </section>
  );
}
