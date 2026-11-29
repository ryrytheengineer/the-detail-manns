"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { MoveHorizontal } from "lucide-react";
import { clips, featured, moreWork, type ClipKey } from "@/data/clips";

/**
 * The work, shown the way Josh records it: a walkaround filmed on his phone
 * when a job is finished. The clip plays by itself; press and drag on it (or
 * on the rail of ticks under it) and you step through it by hand, forwards
 * or backwards, to look at the car from wherever you like.
 *
 * Nothing is simulated. The four clips here are the same files as the rest
 * of the site, re-encoded with a key frame every few frames (public/video/
 * scrub) so they can be stepped through smoothly. The video is not requested
 * until the section is close to the screen.
 */
export function Walkaround() {
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [held, setHeld] = useState(false);
  const reduce = useReducedMotion();

  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const visible = useRef(false);
  const want = useRef<number | null>(null);
  const drag = useRef<{ x: number; t: number; width: number } | null>(null);
  const railHeld = useRef(false);

  const item = featured[active];
  const clip = clips[item.clip];

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play while on screen, unless someone is holding it.
  useEffect(() => {
    const el = video.current;
    if (!el || !near) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (e.isIntersecting && !reduce && !drag.current && !railHeld.current) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near, reduce, active]);

  // The marker on the rail follows the film.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const el = video.current;
      if (visible.current && el && el.duration) {
        const p = el.currentTime / el.duration;
        if (head.current) head.current.style.transform = `translateX(calc(${p.toFixed(4)} * (100% - 2px)))`;
        if (range.current && !railHeld.current) range.current.value = String(Math.round(p * 1000));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const seekTo = (t: number) => {
    const el = video.current;
    if (!el || !el.duration) return;
    const target = Math.min(Math.max(t, 0), el.duration - 0.04);
    want.current = target;
    if (!el.seeking) el.currentTime = target;
  };

  // If the hand moved on while a frame was loading, go to where it is now.
  const onSeeked = () => {
    const el = video.current;
    if (!el || want.current === null) return;
    if ((drag.current || railHeld.current) && Math.abs(el.currentTime - want.current) > 0.03) {
      el.currentTime = want.current;
    }
  };

  const release = () => {
    if (!drag.current && !railHeld.current) return;
    drag.current = null;
    railHeld.current = false;
    want.current = null;
    setHeld(false);
    const el = video.current;
    if (el && visible.current && !reduce) el.play().catch(() => {});
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = video.current;
    if (!el || !el.duration) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    el.pause();
    drag.current = { x: e.clientX, t: el.currentTime, width: e.currentTarget.clientWidth };
    e.currentTarget.setPointerCapture(e.pointerId);
    setHeld(true);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = video.current;
    if (!d || !el || !el.duration) return;
    seekTo(d.t + ((e.clientX - d.x) / d.width) * el.duration);
  };

  return (
    <section ref={section} id="work" className="room bg-ink">
      <div className="gutter grid gap-y-9 md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-8">
        <div className="md:col-span-5 md:col-start-8">
          <h2 className="display display-xl max-w-[13ch] text-paper">Filmed when the job is done.</h2>
          <p className="lead mt-6 max-w-[36ch] text-silver">
            Josh films a walkaround when a job is finished. These are his clips, uncut. Press and drag to move
            around the car yourself.
          </p>
        </div>

        <div className="md:col-span-6 md:col-start-1 md:row-span-2 md:row-start-1">
          <div
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={release}
            onPointerCancel={release}
            className="grain relative aspect-[4/5] cursor-grab touch-pan-y select-none overflow-hidden bg-graphite active:cursor-grabbing"
          >
            <video
              key={clip.file}
              ref={video}
              muted
              loop
              playsInline
              preload="auto"
              draggable={false}
              poster={`/video/${clip.file}.jpg`}
              src={near ? `/video/scrub/${clip.file}.mp4` : undefined}
              aria-label={clip.alt}
              onSeeked={onSeeked}
              onLoadedData={() => {
                if (visible.current && !reduce && !drag.current) video.current?.play().catch(() => {});
              }}
              className="photo-grade settle absolute inset-0 h-full w-full object-cover"
            />
            <p
              aria-hidden
              className={`pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 bg-ink/70 px-3 py-2 text-[0.8125rem] text-paper transition-opacity duration-300 ${
                held ? "opacity-0" : "opacity-100"
              }`}
            >
              <MoveHorizontal size={15} strokeWidth={1.75} />
              Press and drag
            </p>
          </div>

          <div className="relative mt-2 h-9">
            <input
              ref={range}
              type="range"
              min={0}
              max={1000}
              step={5}
              defaultValue={0}
              aria-label={`Move through the walkaround of the ${item.title.toLowerCase()}`}
              onPointerDown={() => {
                railHeld.current = true;
                video.current?.pause();
                setHeld(true);
              }}
              onPointerUp={release}
              onPointerCancel={release}
              onBlur={release}
              onChange={(e) => {
                const el = video.current;
                if (!el || !el.duration) return;
                railHeld.current = true;
                el.pause();
                seekTo((Number(e.currentTarget.value) / 1000) * el.duration);
              }}
              className="peer absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0"
            />
            <div className="rail absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 text-paper/30 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-amber" />
            {/* Clipped, so the travelling marker can never widen the page. */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div ref={head} className="absolute inset-0">
                <span className="absolute left-0 top-1 block h-7 w-0.5 bg-amber" />
              </div>
            </div>
          </div>
        </div>

        <ul className="md:col-span-5 md:col-start-8 md:row-start-2 md:self-end">
          {featured.map((f, i) => {
            const on = i === active;
            return (
              <li key={f.clip}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(i)}
                  className="group flex w-full items-center gap-4 py-2.5 text-left"
                >
                  <span
                    aria-hidden
                    className={`h-0.5 bg-amber transition-[width] duration-500 ease-[var(--ease-weighted)] ${on ? "w-7" : "w-0"}`}
                  />
                  <span
                    className={`wide text-[clamp(1.25rem,1.9vw,1.75rem)] transition-colors duration-300 ${
                      on ? "text-paper" : "text-paper/40 group-hover:text-paper/75"
                    }`}
                  >
                    {f.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-[clamp(4rem,9vw,8rem)]">
        <div className="gutter flex items-baseline justify-between gap-6">
          <h3 className="wide text-[1.25rem] text-paper">More recent work</h3>
          <p className="label text-silver">
            <span className="hidden lg:inline">Hover over a clip to play it</span>
            <span className="lg:hidden">Tap a clip to play it</span>
          </p>
        </div>
        <ul className="no-scrollbar gutter mt-6 flex snap-x gap-1.5 overflow-x-auto lg:grid lg:grid-cols-8 lg:overflow-visible">
          {moreWork.map((id) => (
            <Tile key={id} id={id} />
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A small clip that stays still until it is hovered or tapped. */
function Tile({ id }: { id: ClipKey }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const clip = clips[id];

  const play = () => {
    ref.current
      ?.play()
      .then(() => setOn(true))
      .catch(() => {});
  };
  const stop = () => {
    ref.current?.pause();
    setOn(false);
  };

  return (
    <li className="w-[42vw] shrink-0 snap-start sm:w-[23vw] lg:w-auto">
      <button
        type="button"
        aria-label={`${on ? "Pause" : "Play"}: ${clip.alt}`}
        onClick={() => (on ? stop() : play())}
        onPointerEnter={(e) => e.pointerType === "mouse" && play()}
        onPointerLeave={(e) => e.pointerType === "mouse" && stop()}
        className="relative block aspect-[9/16] w-full overflow-hidden bg-graphite"
      >
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          poster={`/video/${clip.file}.jpg`}
          className="photo-grade absolute inset-0 h-full w-full object-cover"
        >
          <source src={`/video/${clip.file}.mp4`} type="video/mp4" />
        </video>
        <span
          aria-hidden
          className={`absolute inset-0 bg-ink transition-opacity duration-500 ${on ? "opacity-0" : "opacity-25"}`}
        />
      </button>
      <p className="label mt-2.5 text-silver">{clip.caption}</p>
    </li>
  );
}
