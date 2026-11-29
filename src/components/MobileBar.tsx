"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { site } from "@/config/site";

/**
 * Phone only: a bar pinned to the bottom of the screen with the two things
 * a visitor might want at any point, Book and Call. It appears once the
 * opening screen has scrolled away and steps aside while the booking form
 * or the footer is on screen, so it never covers them.
 */
export function MobileBar() {
  const [past, setPast] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const seen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) seen.add(e.target);
          else seen.delete(e.target);
        }
        setBlocked(seen.size > 0);
      },
      { threshold: 0 },
    );
    document.querySelectorAll("#quote, footer").forEach((el) => io.observe(el));

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  const show = past && !blocked;

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex gap-2">
        <Link
          href={site.bookHref}
          tabIndex={show ? 0 : -1}
          className="btn-rake mx-2 flex h-12 flex-1 items-center justify-center text-[0.9375rem]"
        >
          Book a detail
        </Link>
        {site.phone.verified && site.phone.value && (
          <a
            href={site.phoneHref}
            tabIndex={show ? 0 : -1}
            aria-label={`Call ${site.phone.value}`}
            className="flex h-12 w-28 items-center justify-center gap-2 border border-paper/30 text-[0.9375rem] font-medium text-paper"
          >
            <Phone size={16} strokeWidth={1.75} aria-hidden />
            Call
          </a>
        )}
      </div>
    </div>
  );
}
