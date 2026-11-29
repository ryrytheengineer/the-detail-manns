import type { Metadata } from "next";
import { QuoteSection } from "@/components/QuoteSection";
import { RawPhoto } from "@/components/Photo";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Book a detail",
  description: `Book a detail with ${site.name}: choose the service, pick an open day and hold it with a $${site.deposit.amount} deposit.`,
};

export default function ContactPage() {
  return (
    <>
      <section className="bg-ink pb-16 pt-36 md:pb-24 md:pt-48">
        <div className="gutter grid gap-10 md:grid-cols-12 md:items-end">
          <h1 className="display display-hero text-paper md:col-span-8">
            Book a detail.
          </h1>
          <figure className="md:col-span-3 md:col-start-10">
            <div className="relative aspect-[4/5] overflow-hidden bg-graphite">
              <RawPhoto
                src="/images/van-side.jpg"
                alt="The Detail Manns van parked at a job: black with amber and white striping"
                sizes="(min-width: 768px) 25vw, 100vw"
                position="50% 52%"
              />
            </div>
            <figcaption className="label mt-3 text-silver">Look for the van</figcaption>
          </figure>
        </div>
      </section>
      <QuoteSection />
    </>
  );
}
