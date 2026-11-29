"use client";

import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { clips, type ClipKey } from "@/data/clips";

/**
 * A muted, looping walkaround clip. Plays only while on screen and never
 * autoplays for visitors who ask for reduced motion (they get the still).
 *
 * The still is a separate image under the film, not the video's `poster`:
 * iPhones fit a poster inside the frame instead of filling it, which leaves
 * empty bands either side until the film starts, and never starts the film
 * at all in Low Power Mode. The film fades in over the still once it is
 * actually playing.
 */
export function Clip({
  id,
  raw,
  eager,
  ungraded,
  timecode,
  fadeLoop,
  desktopOnly,
  sizes = "(min-width: 1024px) 42vw, 100vw",
  className = "",
}: {
  /** How wide the clip is shown, for the still (same form as an image's `sizes`). */
  sizes?: string;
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
  const [playing, setPlaying] = useState(false);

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
      <Image
        src={`/video/${clip.file}.jpg`}
        alt=""
        fill
        sizes={sizes}
        className={`${ungraded ? "" : "photo-grade"} object-cover ${className}`}
      />
      <video
        ref={ref}
        data-auto=""
        muted
        loop={!fadeLoop}
        playsInline
        preload={eager ? "auto" : "none"}
        aria-label={clip.alt}
        onPlaying={() => setPlaying(true)}
        className={`${ungraded ? "" : "photo-grade"} absolute inset-0 h-full w-full object-cover transition-opacity ${
          fadeLoop ? "duration-[900ms]" : "delay-75 duration-500"
        } ${playing ? "opacity-100" : "opacity-0"} ${className}`}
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
