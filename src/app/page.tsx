import { BeforeAfterSection } from "@/components/BeforeAfterSection";
import { Figures } from "@/components/Figures";
import { Hero } from "@/components/Hero";
import { PaintLab } from "@/components/PaintLab";
import { Process } from "@/components/Process";
import { QuoteSection } from "@/components/QuoteSection";
import { Reviews } from "@/components/Reviews";
import { SectionHeader } from "@/components/SectionHeader";
import { ServiceGrid } from "@/components/ServiceGrid";
import { Standard } from "@/components/Standard";
import { TextLink } from "@/components/Action";
import { WorkReel } from "@/components/WorkReel";
import { services } from "@/data/services";

export default function Home() {
  return (
    <>
      <Hero />
      <Figures />

      <section id="services" className="bg-ink py-24 md:py-32">
        <div className="gutter">
          <SectionHeader label="Services" meta={`${services.length} disciplines`} />
          <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-12 md:items-end">
            <h2 className="display display-lg text-paper md:col-span-8">
              Four kinds of work. All of it by hand.
            </h2>
            <p className="max-w-[38ch] text-[1.0625rem] leading-[1.5] text-silver md:col-span-4">
              Book one service or combine them. Anything can be adjusted to the
              car and what you need from it.{" "}
              <TextLink href="/services" className="text-paper">
                All services and rates
              </TextLink>
            </p>
          </div>
        </div>
        <div className="mt-12 px-3 md:mt-16 md:px-4">
          <ServiceGrid />
        </div>
      </section>

      <section className="bg-ink pb-24 md:pb-32">
        <div className="gutter">
          <SectionHeader label="Paint correction" meta="Try it" />
          <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-12 md:items-end">
            <h2 className="display display-lg text-paper md:col-span-8">What correction does to paint.</h2>
            <p className="max-w-[38ch] text-[1.0625rem] leading-[1.5] text-silver md:col-span-4">
              Swirls are fine scratches that scatter light. Correction levels them out, so the paint reflects
              cleanly again.
            </p>
          </div>
        </div>
        <div className="mt-10 px-3 md:mt-14 md:px-4">
          <PaintLab />
        </div>
      </section>
      <Standard />
      <Process />
      <BeforeAfterSection />
      <WorkReel />
      <Reviews />
      <QuoteSection />
    </>
  );
}
