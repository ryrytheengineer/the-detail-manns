"use client";

import { motion, useScroll } from "motion/react";
import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { clips, reel } from "@/data/clips";
import { Chip } from "./Chip";
import { Clip } from "./Clip";
import { SectionHeader } from "./SectionHeader";

/**
 * Selected work as a horizontal reel of walkaround clips: native scrolling
 * with snap, drag-to-scroll for mouse users, previous/next buttons. Clips
 * play only while on screen. No scroll hijack.
 */
export function WorkReel() {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const { scrollXProgress } = useScroll({ container: track });

  function step(dir: 1 | -1) {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  }

  return (
    <section id="work" className="bg-ink py-24 md:py-32">
      <div className="gutter">
        <SectionHeader label="Work" meta={`${reel.length} walkarounds`} />
      </div>
      <div className="gutter mt-10 grid gap-6 md:mt-14 md:grid-cols-12 md:items-end">
        <h2 className="display display-lg text-paper md:col-span-8">Customer cars, as they left.</h2>
        <div className="flex items-end justify-between gap-6 md:col-span-4">
          <p className="max-w-[30ch] text-[1.0625rem] leading-[1.5] text-silver">
            Josh films a walkaround when each job is finished. These are those clips, uncut.
          </p>
          <div className="hidden shrink-0 gap-px md:flex">
            <button type="button" onClick={() => step(-1)} aria-label="Previous clips" className="flex h-12 w-12 items-center justify-center border border-line text-paper transition-colors duration-300 hover:border-paper">
              <ArrowLeft size={18} strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next clips" className="flex h-12 w-12 items-center justify-center border border-line text-paper transition-colors duration-300 hover:border-paper">
              <ArrowRight size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={track}
        tabIndex={0}
        role="region"
        aria-label="Selected work, scroll sideways"
        className="no-scrollbar gutter mt-12 flex cursor-grab snap-x snap-proximity gap-1 overflow-x-auto scroll-px-[clamp(1.25rem,4vw,3.5rem)] active:cursor-grabbing md:mt-16"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d) e.currentTarget.scrollLeft = d.left - (e.clientX - d.x);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
      >
        {reel.map((id, i) => (
          <figure key={id} className="w-[70vw] shrink-0 snap-start sm:w-auto">
            <div className="grain relative aspect-[9/16] overflow-hidden bg-graphite sm:h-[min(72svh,46rem)]">
              <Clip id={id} className="pointer-events-none" />
            </div>
            <figcaption className="mt-3 flex items-baseline justify-between gap-4 pr-3 text-silver">
              <Chip name={clips[id].caption} hex={clips[id].paint.hex} />
              <span aria-hidden className="label">
                {String(i + 1).padStart(2, "0")} / {String(reel.length).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>
        ))}
        <div aria-hidden className="w-px shrink-0" />
      </div>

      <div className="gutter mt-10">
        <div className="h-px w-full bg-line">
          <motion.div className="h-0.5 origin-left bg-amber" style={{ scaleX: scrollXProgress }} />
        </div>
      </div>
    </section>
  );
}
