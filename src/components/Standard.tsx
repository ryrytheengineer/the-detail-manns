import Image from "next/image";
import { site } from "@/config/site";
import { credentials } from "@/data/content";
import { Photo } from "./Photo";
import { ScrollText } from "./ScrollText";
import { SectionHeader } from "./SectionHeader";

/** The manifesto. The one light section on the page, set on the palette's silver. */
export function Standard() {
  return (
    <section id="about" className="bg-silver py-24 text-ink md:py-36">
      <div className="gutter">
        <SectionHeader label="The standard" meta={`${site.owner}, owner and detailer`} tone="light" />
        <h2 className="sr-only">The standard</h2>
        <ScrollText
          className="display display-xl mt-10 max-w-[20ch] md:mt-14 md:max-w-[19ch]"
          text="Every car deserves to look its best. So the work is done by hand, with the right product for each surface, and it is finished when it is right."
        />

        <div className="mt-20 grid gap-x-12 gap-y-14 md:mt-32 md:grid-cols-12">
          <figure className="-mr-[clamp(1.25rem,4vw,3.5rem)] md:order-2 md:col-span-5 md:col-start-8">
            {/*
              Portrait: the only edit is the background. The white studio
              backdrop was removed (public/images/josh-cutout.png) so he
              stands directly on the section colour, with no box around him.
              The original frame cuts through his left arm, so the figure runs
              off the right edge of the page to hide that straight cut.
              Josh himself is untouched: no retouching, no colour grade.
            */}
            <div className="relative aspect-[4/5] border-b border-ink/30">
              <Image
                src="/images/josh-cutout.png"
                alt="Josh Manns, owner of The Detail Manns, arms crossed and smiling"
                fill
                sizes="(min-width: 768px) 42vw, 100vw"
                className="object-cover object-top"
              />
            </div>
            <figcaption className="meta mt-3 text-ink/70">
              {site.owner}, owner and detailer
            </figcaption>
          </figure>

          <div className="md:order-1 md:col-span-6 md:col-start-1 md:row-start-1 md:self-end">
            <div className="grid gap-8 text-[1.1875rem] leading-[1.5] tracking-[-0.01em] sm:grid-cols-2 sm:gap-10">
              <p>
                The Detail Manns is {site.owner}. He is trained to clean,
                restore and protect a vehicle inside and out, and he does the
                work himself, with products and equipment chosen because they
                are the right ones for the surface in front of him.
              </p>
              <p>
                No two cars arrive in the same condition, so no two details are
                identical. Tell Josh what the car needs and what it has been
                through. The work is shaped around that.
              </p>
            </div>

            <div className="mt-16">
              <h3 className="text-[0.9375rem] font-medium tracking-[-0.01em]">
                Training on record
              </h3>
              <ul className="mt-4 border-t border-ink/25">
                {credentials.map((c) => (
                  <li key={c.title} className="grid grid-cols-[4.5rem_1fr] items-center gap-5 border-b border-ink/25 py-4 sm:grid-cols-[6rem_1fr]">
                    <div className="relative aspect-[4/3] overflow-hidden bg-ink/10">
                      <Photo slot={c.photo} sizes="192px" ungraded />
                    </div>
                    <div>
                      <p className="wide text-[1.375rem] leading-none">{c.title}</p>
                      <p className="label mt-1.5 text-ink/70">{c.issuer}, certificate of completion</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
