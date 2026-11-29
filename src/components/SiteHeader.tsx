"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/config/site";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const firstLink = useRef<HTMLAnchorElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // Clear over the splash, solid once the page moves.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock scroll, move focus in, close on Escape while the menu is open.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500 ${
        scrolled || open ? "border-line bg-ink" : "border-transparent bg-transparent"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <div className="gutter grid h-16 grid-cols-[1fr_auto] items-center md:h-[4.5rem] md:grid-cols-[1fr_auto_1fr]">
        <Link
          href="/"
          onClick={close}
          className="tap slab justify-self-start text-[1.125rem] leading-none text-paper"
        >
          {site.name}
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className="text-[0.875rem] text-paper/70 transition-colors duration-300 hover:text-paper aria-[current=page]:text-paper"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href={site.bookHref}
          className="btn-rake hidden h-10 items-center justify-self-end text-[0.875rem] md:inline-flex"
        >
          Book a detail
        </Link>

        <button
          ref={toggle}
          type="button"
          className="flex h-11 items-center justify-self-end text-[0.9375rem] text-paper md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="gutter flex h-[calc(100dvh-4rem)] flex-col justify-between overflow-y-auto bg-ink pb-8 pt-10 md:hidden"
        >
          <nav aria-label="Mobile" className="settle flex flex-col gap-1">
            {site.nav.map((item, i) => (
              <Link
                key={item.href}
                ref={i === 0 ? firstLink : undefined}
                href={item.href}
                onClick={close}
                className="display py-2 text-[2.5rem] text-paper"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="settle flex flex-col gap-6 [animation-delay:80ms]">
            <p className="flex flex-col gap-2 text-[1.0625rem]">
              {site.phone.verified && site.phone.value && (
                <a href={site.phoneHref} className="text-paper">
                  {site.phone.value}
                </a>
              )}
              <a href={`mailto:${site.email}`} className="text-silver">
                {site.email}
              </a>
            </p>
            <Link href={site.bookHref} onClick={close} className="btn-rake mx-2 inline-flex h-14 items-center justify-center text-base">
              Book a detail
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
