import Link from "next/link";
import { site } from "@/config/site";
import { Photo } from "./Photo";
import { Action } from "./Action";
import { SplitMark } from "./SplitMark";
import { SpeedLine } from "./Livery";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink">
      <SpeedLine className="pt-1" />
      <div className="gutter grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-6">
          <p className="display display-xl max-w-[12ch] text-paper">
            {site.tagline}
          </p>
          <Action href={site.bookHref} className="mt-8">
            Book a Detail
          </Action>
        </div>

        <nav aria-label="Footer" className="md:col-span-2 md:col-start-8">
          <p className="label mb-5 text-silver/70">Site</p>
          <ul className="flex flex-col text-[0.9375rem] text-silver">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-block py-2.5 transition-colors duration-300 hover:text-paper">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="label mb-5 text-silver/70">Contact</p>
          <ul className="flex flex-col text-[0.9375rem] text-silver">
            <li>
              <a href={`mailto:${site.email}`} className="inline-block py-2.5 transition-colors duration-300 hover:text-paper">
                {site.email}
              </a>
            </li>
            {site.phone.verified && site.phone.value && (
              <li>
                <a href={site.phoneHref} className="inline-block py-2.5 transition-colors duration-300 hover:text-paper">
                  {site.phone.value}
                </a>
              </li>
            )}
            {site.serviceArea.verified && site.serviceArea.value && (
              <li className="py-2.5">{site.serviceArea.value}</li>
            )}
            <li>
              <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="inline-block py-2.5 transition-colors duration-300 hover:text-paper">
                Instagram
              </a>
            </li>
            <li>
              <a href={site.social.tiktok} target="_blank" rel="noopener noreferrer" className="inline-block py-2.5 transition-colors duration-300 hover:text-paper">
                TikTok
              </a>
            </li>
          </ul>
        </div>
      </div>

      <SplitMark text={site.name} />

      <div className="gutter flex items-center justify-between gap-6 border-t border-line py-6 pb-8">
        <div className="flex items-center gap-4">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden">
            <Photo slot="logo" sizes="40px" ungraded />
          </div>
          <p className="label text-silver">
            {site.name}. Owned and operated by {site.owner}.
          </p>
        </div>
        <p className="label hidden text-silver sm:block">Preview build</p>
      </div>
    </footer>
  );
}
