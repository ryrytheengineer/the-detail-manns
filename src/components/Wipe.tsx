"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * The 50/50 line as an entrance: the frame is revealed left to right behind
 * a thin vertical line, once, when it first comes into view. `className`
 * sizes the frame; children fill it.
 */
export function Wipe({
  children,
  className = "",
  delay = 0,
  onLoad,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Animate on mount (hero) instead of when scrolled into view. */
  onLoad?: boolean;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={`relative overflow-hidden ${className}`}>{children}</div>;

  const transition = { duration: 1.35, ease, delay };
  const trigger = onLoad
    ? { animate: "shown" as const }
    : { whileInView: "shown" as const, viewport: { once: true, amount: 0.25 } };

  return (
    <motion.div className={`relative overflow-hidden ${className}`} initial="hidden" {...trigger}>
      <motion.div
        className="absolute inset-0"
        variants={{
          hidden: { clipPath: "inset(0% 100% 0% 0%)" },
          shown: { clipPath: "inset(0% 0% 0% 0%)", transition },
        }}
      >
        {children}
      </motion.div>
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 z-[2] w-0.5 bg-amber"
        variants={{
          hidden: { left: "0%", opacity: 1 },
          shown: { left: "100%", opacity: [1, 1, 0], transition },
        }}
      />
    </motion.div>
  );
}
