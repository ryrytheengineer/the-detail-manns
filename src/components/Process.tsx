import { RawPhoto } from "./Photo";
import { SectionHeader } from "./SectionHeader";

const steps = [
  { title: "Request", body: "Send the vehicle, the service and the day you want. The calendar shows which days are open. Quotes are free." },
  { title: "Quote", body: "Josh replies with a price and confirms the day." },
  { title: "Detail", body: "Josh comes to you. Empty the car first, then the work is done by hand with the right product for each surface." },
  { title: "Walkaround", body: "The finished car is filmed. Those clips are the footage on this page." },
];

/*
 * The band is cut on a rake, not a rectangle: its top and bottom edges
 * climb left to right at the angle of the van's stripes, and the stripes
 * themselves are drawn along those edges. RISE is how far the edges climb,
 * as a percentage of the band's height.
 */
const RISE = 14;
const cut = `polygon(0 ${RISE}%, 100% 0, 100% ${100 - RISE}%, 0 100%)`;

export function Process() {
  return (
    <section className="bg-ink pt-24 md:pt-32">
      <div className="gutter">
        <SectionHeader label="Process" meta={`${steps.length} steps`} />
      </div>

      <div className="relative mt-8 h-[30rem] md:mt-10 md:h-[92svh] md:min-h-[26rem]">
        {/* The photo, cut on the rake and faded into the page on the left. */}
        <div className="grain absolute inset-0 overflow-hidden" style={{ clipPath: cut }}>
          {/* The real van, parked on a customer's street. Pushed right so it clears the headline. */}
          <div className="absolute inset-y-0 left-0 right-0 md:left-[24%] md:[mask-image:linear-gradient(to_right,transparent_0%,black_38%)] md:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_38%)]">
            <RawPhoto
              src="/images/van-front.jpg"
              alt="The Detail Manns van parked outside a row of homes: black with amber and white striping, the name and phone number on the side"
              sizes="100vw"
              position="50% 52%"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/60 to-transparent md:from-10% md:via-ink/30 md:via-30% md:to-50%" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent" />
        </div>

        {/* The van's striping, running along both cut edges. */}
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
          {/* top edge: amber band with two broken segments, white pinstripe under it */}
          <polygon points={`0,${RISE} 62,${RISE * 0.38} 62,${RISE * 0.38 + 1.5} 0,${RISE + 1.5}`} fill="#f0a31f" />
          <polygon points={`63.2,${RISE * 0.368} 68,${RISE * 0.32} 68,${RISE * 0.32 + 1.5} 63.2,${RISE * 0.368 + 1.5}`} fill="#f0a31f" />
          <polygon points={`69.2,${RISE * 0.308} 71.4,${RISE * 0.286} 71.4,${RISE * 0.286 + 1.5} 69.2,${RISE * 0.308 + 1.5}`} fill="#f0a31f" />
          <polygon points={`0,${RISE + 2.4} 44,${RISE * 0.56 + 2.4} 44,${RISE * 0.56 + 2.8} 0,${RISE + 2.8}`} fill="#f3f3ef" />
          {/* bottom edge: gold band from the right, white pinstripe above it */}
          <polygon points={`100,${100 - RISE} 46,${100 - RISE * 0.46} 46,${100 - RISE * 0.46 - 1.1} 100,${100 - RISE - 1.1}`} fill="#8f7413" />
          <polygon points={`100,${100 - RISE - 1.9} 60,${100 - RISE * 0.6 - 1.9} 60,${100 - RISE * 0.6 - 2.3} 100,${100 - RISE - 2.3}`} fill="#f3f3ef" />
        </svg>

        <div className="gutter relative flex h-full flex-col justify-center">
          <h2 className="display display-xl max-w-[5ch] text-paper">We come to you.</h2>
          <p className="mt-6 max-w-[26ch] text-[1.0625rem] leading-[1.5] text-paper/85">
            Everything the job needs arrives in the van. You do not have to
            bring the car anywhere.
          </p>
        </div>
      </div>

      <div className="gutter pb-24 md:pb-32">
        <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t border-line py-6">
              <p className="meta tabular-nums text-silver">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="display mt-8 text-[2rem] text-paper">{step.title}</h3>
              <p className="mt-3 max-w-[30ch] text-[0.9375rem] leading-[1.5] text-silver">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
