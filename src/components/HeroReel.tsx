"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { vanRoad } from "@/data/clips";
import { Photo } from "./Photo";

/** How long the photograph holds before the film comes back. */
const STILL_MS = 6500;

/**
 * The opening pictures, cut like two shots of a film: the van on the road,
 * then a slow dissolve to a real photograph of Josh at work, held with a
 * very slow push in, then back. Between them they say the two things the
 * headline's sentence says: they come to you, and the work is done by hand.
 *
 * The photograph is also what a visitor sees if they ask for reduced motion
 * or their phone refuses to autoplay video, so the page never opens on a
 * frozen frame. If the photograph itself fails to load, the film simply
 * loops.
 */
export function HeroReel() {
  const video = useRef<HTMLVideoElement>(null);
  const stillBox = useRef<HTMLDivElement>(null);
  const visible = useRef(true);
  const loaded = useRef(false);
  const [stillLoaded, setStillLoaded] = useState(false);
  const [shot, setShot] = useState<"film" | "still">("film");
  const [rolling, setRolling] = useState(false);
  const reduce = useReducedMotion();
  // The photograph is only ever shown once it has actually loaded.
  const still = stillLoaded && (reduce || shot === "still");

  useEffect(() => {
    const img = stillBox.current?.querySelector("img");
    if (!img) return;
    let live = true;
    img
      .decode()
      .then(() => {
        if (!live) return;
        loaded.current = true;
        setStillLoaded(true);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el || reduce) return;
    let timer: ReturnType<typeof setTimeout>;

    const play = () =>
      el.play().catch((err: unknown) => {
        // Autoplay refused (low power mode, data saver): stay on the photograph.
        if (err instanceof DOMException && err.name === "NotAllowedError") setShot("still");
      });

    const io = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        if (entry.isIntersecting && !el.ended) play();
        else el.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(el);

    const onEnded = () => {
      // No photograph to cut to (it failed to load): run the film again.
      if (!loaded.current) {
        el.currentTime = 0;
        if (visible.current) play();
        return;
      }
      setShot("still");
      timer = setTimeout(() => {
        el.currentTime = 0;
        setShot("film");
        if (visible.current) play();
      }, STILL_MS);
    };
    el.addEventListener("ended", onEnded);

    return () => {
      io.disconnect();
      clearTimeout(timer);
      el.removeEventListener("ended", onEnded);
    };
  }, [reduce]);

  return (
    <>
      <div ref={stillBox} data-on={still} className="hero-still absolute inset-0">
        <Photo slot="hero" sizes="100vw" focus="50% 57%" ungraded className="film-grade" />
        {/* The photograph is brighter than the film, so it gets its own shade under the words. */}
        <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-ink via-ink/50 to-transparent" />
      </div>
      {/* The film, over its own first frame as a still. The still is a separate image
          because iPhones letterbox a video's poster instead of filling the frame. */}
      <div
        className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${still ? "opacity-0" : "opacity-100"}`}
      >
        <Image
          src={`/video/${vanRoad.file}.jpg`}
          alt=""
          fill
          priority
          sizes="100vw"
          className="film-grade object-cover object-[47%_50%] md:object-[50%_100%]"
        />
        <video
          ref={video}
          data-auto=""
          muted
          playsInline
          preload="auto"
          aria-label={vanRoad.alt}
          onPlaying={() => {
            setRolling(true);
            // Started by a tap after the phone refused to start it: cut back to the film.
            setShot("film");
          }}
          className={`film-grade absolute inset-0 h-full w-full object-cover object-[47%_50%] transition-opacity delay-75 duration-500 md:object-[50%_100%] ${
            rolling ? "opacity-100" : "opacity-0"
          }`}
        >
          <source media="(max-width: 767px)" src={`/video/${vanRoad.small}.mp4`} type="video/mp4" />
          <source src={`/video/${vanRoad.file}.mp4`} type="video/mp4" />
        </video>
      </div>
    </>
  );
}
