"use client";

import { motion, useReducedMotion } from "motion/react";
import { site } from "@/config/site";
import { Clip } from "./Clip";
import { Swoosh } from "./Livery";
import { Wipe } from "./Wipe";
import { Action, TextLink } from "./Action";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * The splash: one full-screen shot of water leaving flawless paint, with the
 * headline set on the dark lower half of the picture. The clip is shown
 * without colour so the paint reads black, like the van. Everything (headline,
 * line, button) fits in the first screen at any window height.
 */
export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative isolate h-[100svh] min-h-[34rem] overflow-hidden bg-ink">
      <div className="absolute inset-0 -z-10">
        <Wipe onLoad delay={0.05} className="grain h-full w-full">
          <motion.div
            className="absolute inset-0"
            initial={reduce ? false : { scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.6, ease, delay: 0.05 }}
          >
            <Clip id="surface" eager ungraded fadeLoop className="mono-clip" />
          </motion.div>
        </Wipe>
      </div>
      {/* Legibility: nav at the top, type at the bottom. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-44 bg-gradient-to-b from-ink/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[62%] bg-gradient-to-t from-ink/90 via-ink/45 to-transparent" />

      {/* The van's striping, coming in from the right edge. */}
      <div className="pointer-events-none absolute right-0 top-[22%] -z-10 w-[58vw] overflow-hidden md:top-[24%] md:w-[40vw]">
        <Swoosh className="livery-in block w-[112%] max-w-none" />
      </div>

      <div className="gutter flex h-full flex-col justify-end pb-7 md:pb-9">
        <h1 className="display display-hero text-paper">
          {["Care, down to", "the last detail."].map((line, i) => (
            <span key={line} className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
              <motion.span
                className="block"
                initial={reduce ? false : { y: "108%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1.15, ease, delay: 0.7 + i * 0.1 }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div
          className="mt-6 grid gap-5 border-t border-paper/25 pt-5 md:mt-8 md:grid-cols-12 md:items-end md:pt-6"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease, delay: 1.2 }}
        >
          <p className="max-w-[42ch] text-[1.0625rem] leading-[1.5] text-paper/85 md:col-span-5">
            Mobile detailing, paint correction and ceramic coating, done by
            hand by {site.owner}. We come to you.
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-4 md:col-span-4">
            <Action href={site.bookHref}>Book a Detail</Action>
            <TextLink href="/#work" className="text-[0.9375rem] text-paper">
              See the work
            </TextLink>
          </div>
          <p className="label text-paper/75 md:col-span-3 md:text-right">
            <span className="text-amber">{site.rating.value}</span> on {site.rating.source}, {site.rating.count} reviews
          </p>
        </motion.div>
      </div>
    </section>
  );
}
