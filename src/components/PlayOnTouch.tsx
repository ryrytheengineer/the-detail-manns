"use client";

import { useEffect } from "react";

/**
 * Phones in Low Power Mode (and some data savers) refuse to start a video
 * until the visitor has touched the page, and then only from inside that
 * touch. So whenever the page is tapped or clicked, any film that should be
 * running (marked `data-auto`) and is on screen but stopped is started.
 *
 * Does nothing for visitors who ask for reduced motion, and never restarts
 * a film that has run to its end (the opening reel holds on its photograph).
 */
export function PlayOnTouch() {
  useEffect(() => {
    const kick = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      document.querySelectorAll<HTMLVideoElement>("video[data-auto]").forEach((v) => {
        if (!v.paused || v.ended) return;
        const r = v.getBoundingClientRect();
        if (r.width === 0 || r.bottom < 0 || r.top > window.innerHeight) return;
        v.play().catch(() => {});
      });
    };
    document.addEventListener("touchend", kick, { passive: true });
    document.addEventListener("click", kick);
    return () => {
      document.removeEventListener("touchend", kick);
      document.removeEventListener("click", kick);
    };
  }, []);
  return null;
}
