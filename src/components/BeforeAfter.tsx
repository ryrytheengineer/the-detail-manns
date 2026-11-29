"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import type { Pair } from "@/lib/beforeAfter";
import { RawPhoto } from "./Photo";

/**
 * Before / after comparison. Drag anywhere on the frame, or focus the handle
 * and use the arrow keys. Nudges itself once when first scrolled into view so
 * it is obvious the frame can be dragged.
 */
function Slider({ pair }: { pair: Pair }) {
  const [pos, setPos] = useState(50);
  const frame = useRef<HTMLDivElement>(null);
  const inView = useInView(frame, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const touched = useRef(false);
  const id = useId();

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(50, [50, 68, 38, 50], {
      duration: 2.2,
      ease: [0.65, 0, 0.35, 1],
      delay: 0.3,
      onUpdate: (v) => {
        if (!touched.current) setPos(v);
      },
    });
    return () => controls.stop();
  }, [inView, reduce]);

  function fromPointer(e: React.PointerEvent) {
    const r = frame.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
  }

  const sizes = "(min-width: 1024px) 75vw, 100vw";

  return (
    <div
      ref={frame}
      className="grain relative w-full cursor-ew-resize touch-pan-y select-none overflow-hidden bg-graphite"
      style={{ aspectRatio: pair.aspect, maxHeight: "80svh" }}
      onPointerDown={(e) => {
        touched.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        fromPointer(e);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1 || e.pointerType === "touch") {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e);
        }
      }}
    >
      <RawPhoto src={pair.after.src} position={pair.after.position} sizes={sizes} alt={`${pair.caption}, after`} />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <RawPhoto src={pair.before.src} position={pair.before.position} sizes={sizes} alt={`${pair.caption}, before`} />
      </div>

      <span className="meta pointer-events-none absolute left-4 top-4 bg-ink/85 px-2.5 py-1 text-paper">Before</span>
      <span className="meta pointer-events-none absolute right-4 top-4 bg-amber px-2.5 py-1 font-medium text-ink">After</span>

      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-amber" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-amber text-ink">
          <MoveHorizontal size={18} strokeWidth={1.5} aria-hidden />
        </span>
      </div>

      <label htmlFor={id} className="sr-only">
        {pair.caption}: drag to compare before and after
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(pos)}
        onChange={(e) => {
          touched.current = true;
          setPos(Number(e.target.value));
        }}
        className="absolute bottom-0 left-0 h-3 w-full opacity-0 focus-visible:opacity-100"
      />
    </div>
  );
}

/**
 * The frame always runs the full width of the page grid, so the section never
 * leaves a dead column. With several pairs, they are listed in a row beneath.
 */
export function BeforeAfterGallery({ pairs }: { pairs: Pair[] }) {
  const [index, setIndex] = useState(0);
  const pair = pairs[index];

  return (
    <div>
      <Slider key={pair.id} pair={pair} />
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
        {pairs.length > 1 ? (
          <ol className="flex flex-wrap gap-x-8 gap-y-2">
            {pairs.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={i === index}
                  onClick={() => setIndex(i)}
                  className={`label border-b pb-1 transition-colors duration-300 ${
                    i === index ? "border-paper text-paper" : "border-transparent text-silver/70 hover:text-paper"
                  }`}
                >
                  <span className="mr-2 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  {p.caption}
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p className="label text-paper">{pair.caption}</p>
        )}
        <p className="label text-silver">
          {pair.note ? `${pair.note} ` : ""}Drag the frame, or use the arrow keys.
        </p>
      </div>
    </div>
  );
}
