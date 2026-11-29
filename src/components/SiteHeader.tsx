"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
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
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || open ? "bg-ink" : "bg-transparent"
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
          className="slab justify-self-start text-[1.1875rem] leading-none text-paper"
        >
          {site.name}
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className="text-[0.9375rem] tracking-[-0.01em] text-paper/80 transition-colors duration-300 hover:text-paper aria-[current=page]:text-paper"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href={site.bookHref}
          className="hidden h-10 items-center justify-self-end bg-amber px-5 text-[0.875rem] font-semibold tracking-[-0.01em] text-ink transition-colors duration-300 hover:bg-amber-hi md:inline-flex"
        >
          Book a Detail
        </Link>

        <button
          ref={toggle}
          type="button"
          className="-mr-2 flex h-11 w-11 items-center justify-center justify-self-end text-paper md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="gutter flex h-[calc(100dvh-4rem)] flex-col justify-between overflow-y-auto bg-ink pb-8 pt-6 md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {site.nav.map((item, i) => (
              <Link
                key={item.href}
                ref={i === 0 ? firstLink : undefined}
                href={item.href}
                onClick={close}
                className="display border-b border-line py-4 text-[3rem] text-paper"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-5">
            <a href={`mailto:${site.email}`} className="meta text-silver">
              {site.email}
            </a>
            <Link
              href={site.bookHref}
              onClick={close}
              className="inline-flex h-14 items-center justify-center bg-amber text-base font-semibold text-ink"
            >
              Book a Detail
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
