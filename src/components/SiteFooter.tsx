import Link from "next/link";
import { site } from "@/config/site";
import { Action } from "./Action";
import { Stripes } from "./Stripes";

/** The last screen: the striping, the line lettered on the van, and how to reach Josh. */
export function SiteFooter() {
  const link = "tap inline-block py-1.5 text-silver transition-colors duration-300 hover:text-paper";
  return (
    <footer className="relative overflow-hidden bg-ink">
      <Stripes className="mt-2" />
      <div className="gutter grid grid-cols-[auto_1fr] gap-x-14 gap-y-12 pb-[clamp(3rem,7vw,6rem)] pt-[clamp(2rem,5vw,4rem)] lg:grid-cols-12 lg:gap-x-8">
        <div className="col-span-2 lg:col-span-7">
          <p className="display display-hero max-w-[9ch] text-paper">{site.tagline}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Action href={site.bookHref} className="h-[3.25rem]">
              Book a detail
            </Action>
            {site.phone.verified && site.phone.value && (
              <a href={site.phoneHref} className="tap lead text-paper underline decoration-paper/25 underline-offset-[0.3em] transition-[text-decoration-color] duration-300 hover:decoration-paper">
                {site.phone.value}
              </a>
            )}
          </div>
        </div>

        <nav aria-label="Footer" className="text-[0.9375rem] lg:col-span-2 lg:col-start-8 lg:self-end">
          <ul>
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="text-[0.9375rem] lg:col-span-3 lg:col-start-10 lg:self-end">
          <li>
            <a href={`mailto:${site.email}`} className={`${link} break-words`}>
              {site.email}
            </a>
          </li>
          {site.serviceArea.verified && site.serviceArea.value && <li className="py-1.5 text-silver">{site.serviceArea.value}</li>}
          <li>
            <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className={link}>
              Instagram
            </a>
          </li>
          <li>
            <a href={site.social.tiktok} target="_blank" rel="noopener noreferrer" className={link}>
              TikTok
            </a>
          </li>
        </ul>
      </div>

      <div className="gutter flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t border-line pb-24 pt-6 md:pb-7">
        <p className="slab text-[1.0625rem] text-paper">{site.name}</p>
        <p className="label text-silver">
          Owned and operated by {site.owner}.
          {/* Shown until the site replaces the old one: set SITE_LIVE=1 (see .env.example). */}
          {process.env.SITE_LIVE === "1" ? null : <span className="text-silver/70"> Preview build.</span>}
        </p>
      </div>
    </footer>
  );
}
