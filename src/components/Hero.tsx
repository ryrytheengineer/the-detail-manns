"use client";

import { motion, useReducedMotion } from "motion/react";
import { Phone } from "lucide-react";
import { site } from "@/config/site";
import { vanDrive } from "@/data/clips";
import { Clip } from "./Clip";
import { Action } from "./Action";

const AMBER = "#f0a31f";
const WHITE = "#f3f3ef";

/* The footage dissolves into the page along its bottom edge. */
const DISSOLVE =
  "[mask-image:linear-gradient(to_bottom,black_0%,black_56%,rgba(0,0,0,0.6)_76%,rgba(0,0,0,0.18)_92%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_56%,rgba(0,0,0,0.6)_76%,rgba(0,0,0,0.18)_92%,transparent_100%)]";

/*
 * The opening frame: the van on the road, edge to edge, with nothing boxed
 * off. The footage fades into the page's black at the bottom, and the
 * headline sits in that fade like a film title. The van's striping runs
 * along the bottom edge.
 *
 * One video element serves phone and desktop. The only motion is the
 * footage itself and a single fade when the page opens.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const fade = {
    initial: reduce ? false : ({ opacity: 0 } as const),
    animate: { opacity: 1 },
    transition: { duration: 1.1, delay: 0.2 },
  };

  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink md:block md:h-[100svh] md:min-h-[36rem]">
      {/* The footage */}
      <div className={`grain relative min-h-[19rem] flex-1 md:absolute md:inset-x-0 md:top-0 md:h-[94%] ${DISSOLVE}`}>
        <Clip raw={vanDrive} eager fadeLoop className="object-[58%_60%] md:object-[50%_100%]" />
        {/* a little shade at the top for the menu, and at the edges */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/70 to-transparent md:h-40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_42%,transparent_52%,rgba(11,13,15,0.5)_100%)]" />
        {/* desktop: soft shade rising from the corner the title sits in */}
        <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_62%_58%_at_0%_100%,rgba(11,13,15,0.88)_0%,rgba(11,13,15,0.6)_42%,transparent_78%)] md:block" />
      </div>

      {/* Title and actions, sitting in the fade */}
      <motion.div
        {...fade}
        className="gutter relative -mt-24 pb-20 md:absolute md:inset-x-0 md:bottom-[9.5%] md:mt-0 md:pb-0"
      >
        <h1 className="display text-[14vw] text-paper sm:text-[10vw] md:text-[clamp(2.75rem,5.7vw,6.25rem)]">
          <span className="md:block">Care, down to</span> <span className="md:block">the last detail.</span>
        </h1>
        <div className="mt-6 flex flex-col gap-2.5 md:mt-7 md:block">
          <Action href={site.bookHref} className="h-14 w-full text-base md:h-12 md:w-auto md:text-[0.9375rem]">
            Book a Detail
          </Action>
          {site.phone.verified && site.phone.value && (
            <a
              href={site.phoneHref}
              className="flex h-14 items-center justify-center gap-2.5 border border-paper/30 text-base font-medium text-paper md:hidden"
            >
              <Phone size={17} strokeWidth={1.75} aria-hidden />
              Call {site.phone.value}
            </a>
          )}
        </div>
      </motion.div>

      {/* Striping along the bottom edge: phone */}
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full md:hidden">
        <polygon points="100,0 52,33.6 52,37.4 100,3.8" fill={WHITE} />
        <polygon points="100,16 34,62.2 34,75.2 100,29" fill={AMBER} />
        <polygon points="31,64.3 24,69.2 24,82.2 31,77.3" fill={AMBER} />
        <polygon points="21.5,70.95 18,73.4 18,86.4 21.5,83.95" fill={AMBER} />
      </svg>
      {/* Striping along the bottom edge: desktop */}
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full md:block">
        <polygon points="100,87 34,95.58 34,94.08 100,85.5" fill={AMBER} />
        <polygon points="32.8,95.74 28,96.36 28,94.86 32.8,94.24" fill={AMBER} />
        <polygon points="26.8,96.52 24.6,96.8 24.6,95.3 26.8,95.02" fill={AMBER} />
        <polygon points="100,84.6 52,90.84 52,90.44 100,84.2" fill={WHITE} />
      </svg>
    </section>
  );
}
