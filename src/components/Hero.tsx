"use client";

import { motion, useReducedMotion } from "motion/react";
import { Phone } from "lucide-react";
import { site } from "@/config/site";
import { vanDrive } from "@/data/clips";
import { Clip } from "./Clip";
import { Action } from "./Action";

const AMBER = "#f0a31f";
const WHITE = "#f3f3ef";

/*
 * The splash: the van on the road.
 *
 * Phone: headline at the top, the van in a slanted band across the middle
 * (small enough that the whole van shows), and the two actions at the
 * bottom where a thumb reaches.
 * Desktop: the footage fills the screen, cut on a slant along its bottom
 * edge, with the headline stacked down the left.
 *
 * One video element serves both layouts. The only motion is the footage
 * itself and a single fade when the page opens.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const fade = {
    initial: reduce ? false : ({ opacity: 0 } as const),
    animate: { opacity: 1 },
    transition: { duration: 0.9, delay: 0.15 },
  };

  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink md:block md:h-[100svh] md:min-h-[36rem]">
      {/* Headline (and, on desktop, the button under it) */}
      <motion.div
        {...fade}
        className="gutter pt-24 md:absolute md:inset-y-0 md:left-0 md:z-10 md:flex md:w-[42%] md:flex-col md:justify-center md:pt-16"
      >
        <h1 className="display text-[15.5vw] text-paper sm:text-[11vw] md:text-[clamp(2.75rem,7.2vw,7.75rem)]">
          Care, down to the last detail.
        </h1>
        <div className="mt-8 hidden md:block">
          <Action href={site.bookHref}>Book a Detail</Action>
        </div>
      </motion.div>

      {/* The footage */}
      <div className="relative mt-5 min-h-[15rem] flex-1 md:absolute md:inset-0 md:-z-10 md:mt-0">
        <div className="grain absolute inset-0 overflow-hidden [clip-path:polygon(0_11%,100%_0,100%_89%,0_100%)] md:[clip-path:polygon(0_0,100%_0,100%_87%,0_100%)]">
          <div className="absolute inset-0 md:left-[19%] md:-right-[19%] md:[mask-image:linear-gradient(to_right,transparent_0%,black_38%)] md:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_38%)]">
            <Clip raw={vanDrive} eager fadeLoop className="object-[60%_50%] md:object-center" />
          </div>
          <div className="absolute inset-x-0 top-0 hidden h-40 bg-gradient-to-b from-ink/75 to-transparent md:block" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-ink/80 from-10% to-transparent to-45% md:block" />
          <div className="absolute inset-x-0 bottom-0 hidden h-[30%] bg-gradient-to-t from-ink via-ink/40 to-transparent md:block" />
        </div>

        {/* Striping along the cut edges: phone */}
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full md:hidden">
          <polygon points="0,11 64,3.96 64,6.2 0,13.24" fill={AMBER} />
          <polygon points="66,3.74 74,2.86 74,5.1 66,5.98" fill={AMBER} />
          <polygon points="100,89 40,95.6 40,94.5 100,87.9" fill={WHITE} />
        </svg>
        {/* Striping along the cut edge: desktop */}
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full md:block">
          <polygon points="100,87 34,95.58 34,94.08 100,85.5" fill={AMBER} />
          <polygon points="32.8,95.74 28,96.36 28,94.86 32.8,94.24" fill={AMBER} />
          <polygon points="26.8,96.52 24.6,96.8 24.6,95.3 26.8,95.02" fill={AMBER} />
          <polygon points="100,84.6 52,90.84 52,90.44 100,84.2" fill={WHITE} />
        </svg>
      </div>

      {/* Actions: phone only (desktop has the button under the headline) */}
      <motion.div {...fade} className="gutter flex flex-col gap-3 pb-7 pt-5 md:hidden">
        <Action href={site.bookHref} className="h-14 w-full text-base">
          Book a Detail
        </Action>
        {site.phone.verified && site.phone.value && (
          <a
            href={site.phoneHref}
            className="flex h-14 items-center justify-center gap-2.5 border border-paper/30 text-base font-medium text-paper"
          >
            <Phone size={17} strokeWidth={1.75} aria-hidden />
            Call {site.phone.value}
          </a>
        )}
      </motion.div>
    </section>
  );
}
