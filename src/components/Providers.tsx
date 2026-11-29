"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  // "user" = honour the OS reduced-motion setting for every animation.
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
