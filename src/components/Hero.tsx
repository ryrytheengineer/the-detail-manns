"use client";

import { motion, useReducedMotion } from "motion/react";
import { site } from "@/config/site";
import { vanDrive } from "@/data/clips";
import { Clip } from "./Clip";
import { Wipe } from "./Wipe";
import { Action, TextLink } from "./Action";

const ease = [0.16, 1, 0.3, 1] as const;
const lines = ["Care,", "down to", "the last", "detail."];

/*
 * The splash: the van on the road, full screen. The picture is not a
 * rectangle: its bottom edge is cut on the rake of the van's stripes and the
 * stripes are drawn along that cut. RISE is how far the edge climbs from
 * left to right, as a percentage of the screen height.
 */
const RISE = 13;
const cut = `polygon(0 0, 100% 0, 100% ${100 - RISE}%, 0 100%)`;

export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative isolate h-[100svh] min-h-[36rem] overflow-hidden bg-ink">
      {/* Footage, cut on the rake. Pushed right on wide screens so the van clears the headline. */}
      <div className="absolute inset-0 -z-10" style={{ clipPath: cut }}>
        <Wipe onLoad delay={0.05} className="grain h-full w-full">
          <motion.div
            className="absolute inset-y-0 left-0 right-0 md:left-[19%] md:-right-[19%]"
            initial={reduce ? false : { scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.6, ease, delay: 0.05 }}
          >
            <Clip raw={vanDrive} eager fadeLoop className="object-[38%_50%] md:object-center" />
          </motion.div>
          {/* Legibility: nav at the top, type at the left and bottom. */}
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/75 to-transparent" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-ink from-16% via-ink/35 via-40% to-transparent to-60% md:block" />
          <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-ink via-ink/70 to-transparent md:h-[30%] md:via-ink/40" />
        </Wipe>
      </div>

      {/* The van's striping along the cut edge. */}
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 h-full w-full">
        <polygon points={`100,${100 - RISE} 34,${100 - RISE * 0.34} 34,${100 - RISE * 0.34 - 1.5} 100,${100 - RISE - 1.5}`} fill="#f0a31f" />
        <polygon points={`32.8,${100 - RISE * 0.328} 28,${100 - RISE * 0.28} 28,${100 - RISE * 0.28 - 1.5} 32.8,${100 - RISE * 0.328 - 1.5}`} fill="#f0a31f" />
        <polygon points={`26.8,${100 - RISE * 0.268} 24.6,${100 - RISE * 0.246} 24.6,${100 - RISE * 0.246 - 1.5} 26.8,${100 - RISE * 0.268 - 1.5}`} fill="#f0a31f" />
        <polygon points={`100,${100 - RISE - 2.4} 52,${100 - RISE * 0.52 - 2.4} 52,${100 - RISE * 0.52 - 2.8} 100,${100 - RISE - 2.8}`} fill="#f3f3ef" />
      </svg>

      <div className="gutter flex h-full flex-col justify-end pb-[9svh] md:justify-center md:pb-0 md:pt-16">
        <h1 className="display display-xl text-paper md:max-w-[36%]">
          {lines.map((line, i) => (
            <span key={line} className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
              <motion.span
                className="block"
                initial={reduce ? false : { y: "108%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1.1, ease, delay: 0.6 + i * 0.08 }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div
          className="mt-6 md:max-w-[30%]"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease, delay: 1.15 }}
        >
          <p className="max-w-[34ch] text-[1.0625rem] leading-[1.5] text-paper/85">
            Mobile detailing, paint correction and ceramic coating, done by
            hand by {site.owner}. We come to you.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Action href={site.bookHref}>Book a Detail</Action>
            <TextLink href="/#work" className="text-[0.9375rem] text-paper">
              See the work
            </TextLink>
          </div>
          <p className="label mt-6 text-paper/75">
            <span className="text-amber">{site.rating.value}</span> on {site.rating.source}, {site.rating.count} reviews
          </p>
        </motion.div>
      </div>
    </section>
  );
}
