"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { clips, type ClipKey } from "@/data/clips";

/**
 * A muted, looping walkaround clip. Plays only while on screen and never
 * autoplays for visitors who ask for reduced motion (they get the poster).
 */
export function Clip({
  id,
  raw,
  eager,
  ungraded,
  timecode,
  fadeLoop,
  desktopOnly,
  className = "",
}: {
  /** On phones show the poster only and never load the video (grids of several clips). */
  desktopOnly?: boolean;
  /** For clips whose last frame does not match the first: fade out, restart, fade in. */
  fadeLoop?: boolean;
  id?: ClipKey;
  /** For a clip that is not in the `clips` list: its file name and alt text. */
  raw?: { file: string; alt: string; small?: string };
  /** Load immediately (hero). Everything else waits until it is near the viewport. */
  eager?: boolean;
  /** Skip the shared grade (the caller applies its own). */
  ungraded?: boolean;
  /** Show the clip's running time in the bottom-right corner. */
  timecode?: boolean;
  className?: string;
}) {
  const clip = raw ?? clips[id!];
  const ref = useRef<HTMLVideoElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    if (desktopOnly && window.matchMedia("(max-width: 767px)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce, desktopOnly]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !fadeLoop) return;
    let timer: ReturnType<typeof setTimeout>;
    const onEnded = () => {
      el.style.opacity = "0";
      timer = setTimeout(() => {
        el.currentTime = 0;
        el.play().catch(() => {});
        el.style.opacity = "1";
      }, 900);
    };
    el.addEventListener("ended", onEnded);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("ended", onEnded);
    };
  }, [fadeLoop]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !timecode) return;
    let raf = 0;
    const tick = () => {
      if (readout.current) {
        const t = el.currentTime;
        const d = Number.isFinite(el.duration) ? el.duration : 0;
        readout.current.textContent = `${t.toFixed(2).padStart(5, "0")} / ${d.toFixed(2).padStart(5, "0")} s`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [timecode]);

  return (
    <>
      <video
        ref={ref}
        muted
        loop={!fadeLoop}
        playsInline
        preload={eager ? "auto" : "none"}
        poster={`/video/${clip.file}.jpg`}
        aria-label={clip.alt}
        className={`${ungraded ? "" : "photo-grade"} absolute inset-0 h-full w-full object-cover ${fadeLoop ? "transition-opacity duration-[900ms]" : ""} ${className}`}
      >
        {"small" in clip && clip.small && (
          <source media="(max-width: 767px)" src={`/video/${clip.small}.mp4`} type="video/mp4" />
        )}
        <source src={`/video/${clip.file}.mp4`} type="video/mp4" />
      </video>
      {timecode && (
        <span ref={readout} aria-hidden className="meta absolute bottom-3 right-4 z-[1] tabular-nums text-paper/80">
          00.00 / 00.00 s
        </span>
      )}
    </>
  );
}
