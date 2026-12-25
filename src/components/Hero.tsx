import { Phone } from "lucide-react";
import { site } from "@/config/site";
import { getRating } from "@/lib/rating";
import { Action } from "./Action";
import { HeroReel } from "./HeroReel";
import { Stripes } from "./Stripes";

/* The film dissolves into the page along its bottom edge. */
const DISSOLVE =
  "[mask-image:linear-gradient(to_bottom,black_0%,black_58%,rgba(0,0,0,0.55)_78%,rgba(0,0,0,0.15)_93%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_58%,rgba(0,0,0,0.55)_78%,rgba(0,0,0,0.15)_93%,transparent_100%)]";

/*
 * The opening frame. Two shots fill the screen in turn (the van on the road,
 * then Josh at work; see HeroReel) and fade into the page; the title, one
 * sentence, the booking button and the Google rating sit on a single line
 * of the grid across the bottom.
 *
 * This is the one choreographed moment on the site: as the page opens the
 * title rises line by line, the sentence and actions fade up after it, and
 * the van's striping is drawn across the bottom edge. All of it is CSS
 * (see "Motion" in globals.css) and is skipped for reduced motion.
 */
export async function Hero() {
  const rating = await getRating();
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-ink md:min-h-[max(100svh,40rem)]">
      <div className={`grain fade absolute inset-x-0 top-0 h-[64svh] md:h-[90%] ${DISSOLVE}`}>
        <HeroReel />
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-ink/70 to-transparent" />
      </div>

      <div className="gutter relative grid gap-y-6 pb-[calc(clamp(2.25rem,6.2vw,5.5rem)+1.5rem)] pt-[50svh] lg:grid-cols-12 lg:items-end lg:gap-x-8 lg:pt-0">
        <h1 className="display display-hero text-paper lg:col-span-7">
          <span className="rise-mask">
            <span className="rise [animation-delay:150ms]">Care, down to</span>
          </span>
          <span className="rise-mask">
            <span className="rise [animation-delay:270ms]">the last detail.</span>
          </span>
        </h1>

        <div className="fade [animation-delay:700ms] lg:col-span-4 lg:col-start-9 lg:pb-1.5">
          <p className="lead max-w-[36ch] text-paper/80">
            Specializes in interior and exterior detailing, paint correction, and ceramic coatings. Delivering
            professional services to your doorstep.
          </p>
          <div className="mt-6 flex flex-col gap-x-7 gap-y-4 sm:flex-row sm:flex-wrap sm:items-center">
            <Action href={site.bookHref} className="h-14 w-full text-base sm:h-[3.25rem] sm:w-auto sm:text-[0.9375rem]">
              Book a detail
            </Action>
            {site.phone.verified && site.phone.value && (
              <a
                href={site.phoneHref}
                className="flex h-14 items-center justify-center gap-2.5 border border-paper/25 text-base font-medium text-paper sm:hidden"
              >
                <Phone size={16} strokeWidth={1.75} aria-hidden />
                Call {site.phone.value}
              </a>
            )}
            <a
              href={rating.url}
              target="_blank"
              rel="noopener noreferrer"
              className="tap inline-flex items-baseline gap-2 self-center text-[0.9375rem] text-paper/75 transition-colors duration-300 hover:text-paper sm:self-auto"
            >
              <span aria-hidden className="text-amber">
                ★
              </span>
              <span>
                <span className="text-paper">{rating.value}</span> from {rating.count} {rating.source}{" "}
                reviews
              </span>
            </a>
          </div>
        </div>
      </div>

      <Stripes className="draw absolute inset-x-0 bottom-0" />
    </section>
  );
}
