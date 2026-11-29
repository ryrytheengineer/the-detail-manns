"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import { useReducedMotion } from "motion/react";
import { MoveHorizontal, Play } from "lucide-react";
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
 *
 * Phones need three things handled that a desktop does not (see README,
 * "Video"): a finger is followed with touch events and a sideways lock, so
 * a vertical swipe still scrolls the page; the still photograph is its own
 * image under the film, because iPhones letterbox a video's poster; and a
 * phone that refuses to start video by itself (Low Power Mode) is offered
 * "Tap to play" instead of a control that does nothing.
 */
export function Walkaround() {
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [held, setHeld] = useState(false);
  /** File name of the clip that has a frame on screen, so the film can fade in over its still. */
  const [shown, setShown] = useState<string | null>(null);
  /** The phone refused to start the film without a tap. */
  const [blocked, setBlocked] = useState(false);
  const reduce = useReducedMotion();

  const section = useRef<HTMLElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const visible = useRef(false);
  const holding = useRef(false);
  /** Where the hand has asked for, 0 to 1, while it is holding. */
  const want = useRef<number | null>(null);
  /** Where the film is, 0 to 1. */
  const at = useRef(0);
  /** Where a drag on the picture started: the finger's x, the film's position, the picture's width. */
  const grab = useRef({ x: 0, at: 0, width: 1 });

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

  const play = () => {
    const el = video.current;
    if (!el || reduce) return;
    el.play()
      .then(() => setBlocked(false))
      .catch((err: unknown) => {
        // Refused until the visitor touches the page (Low Power Mode, data saver).
        if (err instanceof DOMException && err.name === "NotAllowedError") setBlocked(true);
      });
  };

  const paint = (p: number) => {
    if (head.current) head.current.style.transform = `translateX(calc(${p.toFixed(4)} * (100% - 2px)))`;
    if (range.current) range.current.value = String(Math.round(p * 1000));
  };

  const seekTo = (p: number) => {
    const to = Math.min(Math.max(p, 0), 1);
    want.current = to;
    at.current = to;
    // The marker follows the hand at once, even if the frame takes a moment.
    paint(to);
    const el = video.current;
    // If the film's length is not known yet, onLoadedMetadata goes there.
    if (!el || !el.duration) return;
    if (!el.seeking) el.currentTime = Math.min(to * el.duration, el.duration - 0.04);
  };

  // If the hand moved on while a frame was loading, go to where it is now.
  const catchUp = () => {
    const el = video.current;
    if (!el || !el.duration || want.current === null || !holding.current) return;
    const t = Math.min(want.current * el.duration, el.duration - 0.04);
    if (Math.abs(el.currentTime - t) > 0.03) el.currentTime = t;
  };

  const hold = () => {
    holding.current = true;
    video.current?.pause();
    setHeld(true);
  };

  const release = () => {
    if (!holding.current) return;
    holding.current = false;
    want.current = null;
    setHeld(false);
    if (visible.current) play();
  };

  // Play while on screen, unless someone is holding it.
  const onSight = useEffectEvent((seen: boolean) => {
    visible.current = seen;
    if (seen && !holding.current) play();
    else if (!seen) video.current?.pause();
  });
  useEffect(() => {
    const el = video.current;
    if (!el || !near) return;
    const io = new IntersectionObserver(([e]) => onSight(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [near, active]);

  // The marker on the rail follows the film.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const el = video.current;
      if (visible.current && !holding.current && el && el.duration) {
        at.current = el.currentTime / el.duration;
        if (head.current) head.current.style.transform = `translateX(calc(${at.current.toFixed(4)} * (100% - 2px)))`;
        if (range.current) range.current.value = String(Math.round(at.current * 1000));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // On the picture: a sideways drag moves through the film from where it was.
  useDrag(surface, true, {
    start: (x, box) => {
      grab.current = { x, at: at.current, width: box.width || 1 };
      hold();
    },
    move: (x) => seekTo(grab.current.at + (x - grab.current.x) / grab.current.width),
    end: release,
    // A tap starts a film the phone would not start by itself.
    tap: () => {
      if (video.current?.paused) play();
    },
  });

  // On the rail: the film goes to wherever the rail is touched.
  useDrag(rail, false, {
    start: (x, box) => {
      hold();
      seekTo((x - box.left) / (box.width || 1));
    },
    move: (x, box) => seekTo((x - box.left) / (box.width || 1)),
    end: release,
  });

  const filmShown = shown === clip.file;

  return (
    <section ref={section} id="work" className="room bg-ink">
      <div className="gutter grid gap-y-9 md:grid-cols-12 md:grid-rows-2 md:gap-x-8">
        <div className="md:col-span-5 md:col-start-8 md:self-end">
          <h2 className="display display-xl max-w-[13ch] text-paper">Filmed when the job is done.</h2>
          <p className="lead mt-6 max-w-[36ch] text-silver">
            Josh films a walkaround when a job is finished. These are his clips, uncut. Press and drag to move
            around the car yourself.
          </p>
        </div>

        <div className="md:col-span-6 md:col-start-1 md:row-span-2 md:row-start-1">
          <div
            ref={surface}
            className="grain relative aspect-[4/5] cursor-grab touch-pan-y select-none overflow-hidden bg-graphite [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] active:cursor-grabbing"
          >
            <Image
              key={clip.file}
              src={`/video/${clip.file}.jpg`}
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              draggable={false}
              className="photo-grade object-cover"
            />
            <video
              key={`film-${clip.file}`}
              ref={video}
              data-auto=""
              muted
              loop
              playsInline
              preload="auto"
              draggable={false}
              src={near ? `/video/scrub/${clip.file}.mp4` : undefined}
              aria-label={clip.alt}
              onSeeked={catchUp}
              onLoadedMetadata={catchUp}
              onLoadedData={() => {
                setShown(clip.file);
                if (visible.current && !holding.current) play();
              }}
              onPlaying={() => {
                setShown(clip.file);
                setBlocked(false);
              }}
              className={`photo-grade absolute inset-0 h-full w-full object-cover transition-opacity delay-75 duration-300 ${
                filmShown ? "opacity-100" : "opacity-0"
              }`}
            />
            <p
              aria-hidden
              className={`pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 bg-ink/70 px-3 py-2 text-[0.8125rem] text-paper transition-opacity duration-300 ${
                held ? "opacity-0" : "opacity-100"
              }`}
            >
              {blocked ? (
                <>
                  <Play size={14} strokeWidth={1.75} />
                  Tap to play
                </>
              ) : (
                <>
                  <MoveHorizontal size={15} strokeWidth={1.75} />
                  Press and drag
                </>
              )}
            </p>
          </div>

          <div ref={rail} className="relative mt-1 h-11 cursor-ew-resize touch-none select-none [-webkit-tap-highlight-color:transparent] md:mt-2 md:h-9">
            {/* For the keyboard and screen readers. A hand uses the rail itself. */}
            <input
              ref={range}
              type="range"
              min={0}
              max={1000}
              step={5}
              defaultValue={0}
              aria-label={`Move through the walkaround of the ${item.title.toLowerCase()}`}
              onBlur={release}
              onChange={(e) => {
                if (!holding.current) hold();
                seekTo(Number(e.currentTarget.value) / 1000);
              }}
              className="peer pointer-events-none absolute inset-0 h-full w-full opacity-0"
            />
            <div className="rail absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 text-paper/30 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-amber" />
            {/* Clipped, so the travelling marker can never widen the page. */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div ref={head} className="absolute inset-0">
                <span
                  className={`absolute left-0 top-1/2 block w-0.5 -translate-y-1/2 bg-amber transition-[height] duration-200 ${
                    held ? "h-9" : "h-7"
                  }`}
                />
              </div>
            </div>
          </div>
        </div>

        <ul className="md:col-span-5 md:col-start-8 md:row-start-2 md:self-start md:pt-4">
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

      <div className="mt-[clamp(3.5rem,7vw,6rem)]">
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

type DragHandlers = {
  start: (x: number, box: DOMRect) => void;
  move: (x: number, box: DOMRect) => void;
  end: () => void;
  /** A touch that ended without moving (only when `sideways`). */
  tap?: () => void;
};

/**
 * Follows a hand across an element. A mouse or pen is followed with pointer
 * events. A finger is followed with touch events, which every phone browser
 * has handled the same way for years.
 *
 * With `sideways`, a finger only takes hold once it has clearly moved
 * sideways; a vertical swipe is left alone so the page scrolls (the element
 * needs `touch-action: pan-y`). Without it, the element is taken hold of the
 * moment it is touched (it needs `touch-action: none`).
 */
function useDrag(ref: RefObject<HTMLElement | null>, sideways: boolean, handlers: DragHandlers) {
  const start = useEffectEvent(handlers.start);
  const move = useEffectEvent(handlers.move);
  const end = useEffectEvent(handlers.end);
  const tap = useEffectEvent(() => handlers.tap?.());

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let state: "idle" | "waiting" | "dragging" = "idle";
    let id: number | null = null;
    let x0 = 0;
    let y0 = 0;
    let box = el.getBoundingClientRect();

    const finish = (tapped: boolean) => {
      const was = state;
      state = "idle";
      id = null;
      if (was === "dragging") end();
      else if (was === "waiting" && tapped) tap();
    };

    // Mouse and pen.
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0 || state !== "idle") return;
      e.preventDefault();
      id = e.pointerId;
      box = el.getBoundingClientRect();
      state = "dragging";
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      start(e.clientX, box);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || state !== "dragging" || e.pointerId !== id) return;
      move(e.clientX, box);
    };
    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.pointerId !== id) return;
      finish(false);
    };

    // Fingers.
    const mine = (list: TouchList) => {
      for (let i = 0; i < list.length; i++) if (list[i].identifier === id) return list[i];
      return null;
    };
    const onTouchStart = (e: TouchEvent) => {
      if (state !== "idle") return;
      const t = e.changedTouches[0];
      id = t.identifier;
      x0 = t.clientX;
      y0 = t.clientY;
      box = el.getBoundingClientRect();
      if (sideways) {
        state = "waiting";
        return;
      }
      if (e.cancelable) e.preventDefault();
      state = "dragging";
      start(t.clientX, box);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (state === "idle") return;
      const t = mine(e.touches);
      if (!t) return;
      if (state === "waiting") {
        const dx = Math.abs(t.clientX - x0);
        const dy = Math.abs(t.clientY - y0);
        if (dx < 6 && dy < 6) return;
        // Mostly vertical, or the browser has already started scrolling: leave it to the page.
        if (dy > dx || !e.cancelable) {
          state = "idle";
          id = null;
          return;
        }
        state = "dragging";
        start(x0, box);
      }
      if (e.cancelable) e.preventDefault();
      move(t.clientX, box);
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (id === null || !mine(e.changedTouches)) return;
      finish(e.type === "touchend");
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerEnd);
    el.addEventListener("pointercancel", onPointerEnd);
    el.addEventListener("touchstart", onTouchStart, { passive: sideways });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerEnd);
      el.removeEventListener("pointercancel", onPointerEnd);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [ref, sideways]);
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
