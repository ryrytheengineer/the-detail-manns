import { site } from "@/config/site";
import { credentials } from "@/data/content";
import { Photo, RawPhoto } from "./Photo";

/**
 * The team: Josh and Ryan. Their standard in one sentence, one photograph
 * of the two of them, and Josh's own account of the business. Josh's
 * training sits in one line, with the certificates a click away for anyone
 * who wants to see them. Names and roles come from site.team.
 */
export function Team() {
  const [josh, ryan] = site.team;
  return (
    <section id="about" className="room bg-metal text-ink">
      <div className="gutter">
        <div className="grid gap-y-6 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <h2 className="display display-xl max-w-[13ch] lg:col-span-7">Every car deserves to look its best.</h2>
          <p className="lead max-w-[36ch] text-ink/75 lg:col-span-4 lg:col-start-9">
            So the work is done by hand, with the right product for each surface, and it is finished when it is
            right.
          </p>
        </div>

        <figure className="mt-[clamp(2.5rem,5vw,4.5rem)]">
          <div className="grain relative aspect-[4/3] overflow-hidden bg-ink/10 sm:aspect-[2/1]">
            <RawPhoto
              src="/images/team/team-duo-wide.jpg"
              alt="Ryan and Josh Manns standing together on a driveway between a blue Lamborghini and a black Ferrari"
              sizes="(min-width: 1024px) 92vw, 100vw"
              position="46% 50%"
            />
          </div>
          <figcaption className="mt-3 flex flex-wrap justify-between gap-x-10 gap-y-1 border-t border-ink/20 pt-3 text-[0.9375rem]">
            <span>
              <span className="font-medium">{ryan.name}</span>
              <span className="text-ink/65">, {ryan.role.toLowerCase()} (left)</span>
            </span>
            <span>
              <span className="font-medium">{josh.name}</span>
              <span className="text-ink/65">, {josh.role.toLowerCase()} (right)</span>
            </span>
          </figcaption>
        </figure>

        <div className="mt-[clamp(2.5rem,6vw,5rem)] grid gap-y-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="flex max-w-[46ch] flex-col gap-5 lg:col-span-6">
            {/* Josh's own words (supplied 29 November 2026). */}
            <p>
              Founded by {josh.name}, a professionally trained and certified automotive detailer. The Detail Manns
              is dedicated to cleaning, restoring, and protecting vehicles with precision and care.
            </p>
            <p>
              Josh and his team use professional-grade products, specialized equipment, and proven techniques to
              deliver exceptional results tailored to each vehicle’s unique needs.
            </p>
          </div>

          <details className="group max-w-[46ch] self-start border-t border-ink/20 pt-5 lg:col-span-5 lg:col-start-8">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span className="font-medium">Josh is trained by Care Tech Training</span> in detailing, Shield
              ceramic coatings, and sanding and leveling.{" "}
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
