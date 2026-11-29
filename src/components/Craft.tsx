import Image from "next/image";
import { site } from "@/config/site";
import { credentials } from "@/data/content";
import { Photo } from "./Photo";

/**
 * Josh. After the film and the footage, a quiet room: his portrait, his
 * standard in one sentence, and a short account of how he works. The
 * training sits in one line, with the certificates a click away for anyone
 * who wants to see them. (He is shown at work in the opening reel.)
 */
export function Craft() {
  return (
    <section id="about" className="room overflow-hidden bg-metal text-ink">
      <div className="gutter grid gap-y-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8">
        <div className="lg:col-span-6">
          <h2 className="display display-xl max-w-[13ch]">Every car deserves to look its best.</h2>
          <p className="lead mt-6 max-w-[36ch] text-ink/75">
            So the work is done by hand, with the right product for each surface, and it is finished when it is
            right.
          </p>
        </div>

        {/*
          Portrait: the only edit is the background, which was removed so he
          stands directly on the section colour. The original frame cuts
          through his left arm, so the figure runs off the right edge of the
          page to hide that straight cut. Josh himself is untouched.
        */}
        <figure className="-mr-[var(--gutter)] sm:ml-auto sm:w-[min(100%,30rem)] lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:ml-0 lg:w-auto lg:self-end">
          <div className="relative aspect-[4/5]">
            <Image
              src="/images/josh-cutout.png"
              alt="Josh Manns, owner of The Detail Manns, arms crossed and smiling"
              fill
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover object-top"
            />
          </div>
          <figcaption className="label border-t border-ink/20 pt-3 text-ink/70">{site.owner}, owner and detailer</figcaption>
        </figure>

        <div className="lg:col-span-5 lg:row-start-2 lg:self-end">
          <div className="flex max-w-[46ch] flex-col gap-5">
            <p>
              The Detail Manns is {site.owner}. He is trained to clean, restore and protect a vehicle inside and
              out, and he does the work himself, with products and equipment chosen because they are the right
              ones for the surface in front of him.
            </p>
            <p>
              No two cars arrive in the same condition, so no two details are identical. Tell Josh what the car
              needs and what it has been through. The work is shaped around that.
            </p>
          </div>

          <details className="group mt-10 max-w-[46ch] border-t border-ink/20 pt-5">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span className="font-medium">Trained by Care Tech Training</span> in detailing, Shield ceramic
              coatings, and sanding and leveling.{" "}
              <span className="underline decoration-ink/40 underline-offset-[0.3em] group-open:hidden">
                View the certificates
              </span>
              <span className="hidden underline decoration-ink/40 underline-offset-[0.3em] group-open:inline">
                Hide the certificates
              </span>
            </summary>
            <ul className="settle mt-5 grid grid-cols-3 gap-2">
              {credentials.map((c) => (
                <li key={c.title}>
                  <div className="relative aspect-[4/3] overflow-hidden bg-ink/10">
                    <Photo slot={c.photo} sizes="(min-width: 1024px) 14vw, 30vw" ungraded />
                  </div>
                  <p className="label mt-2 text-ink/70">{c.title}</p>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </section>
  );
}
