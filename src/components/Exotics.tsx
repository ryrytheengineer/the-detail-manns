import { RawPhoto } from "./Photo";

/**
 * Exotics. Three photographs from one job: a Lamborghini being washed by
 * hand, with Josh and Ryan both in frame across the set. Nothing is said
 * here that the photographs do not show.
 */
const shots = [
  {
    src: "/images/team/exotic-side.jpg",
    alt: "Josh Manns crouched beside a blue Lamborghini, washing the door by hand, with the work van behind him",
    who: "Josh Manns",
    position: "50% 50%",
  },
  {
    src: "/images/team/exotic-hood.jpg",
    alt: "Ryan leaning over the foam-covered hood of a blue Lamborghini with a wash mitt",
    who: "Ryan",
    position: "55% 66%",
  },
  {
    src: "/images/team/exotic-rear.jpg",
    alt: "Josh Manns washing the rear deck and wing of a blue Lamborghini by hand",
    who: "Josh Manns",
    position: "60% 55%",
  },
];

export function Exotics() {
  const [wide, ...tall] = shots;
  return (
    <section id="exotics" className="room bg-ink">
      <div className="gutter">
        <div className="grid gap-y-6 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <h2 className="display display-xl text-paper lg:col-span-6">Exotics, by hand.</h2>
          <p className="lead max-w-[38ch] text-silver lg:col-span-4 lg:col-start-9">
            The same hand wash and the same two people, whether it is a daily driver or a Lamborghini.
          </p>
        </div>

        <div className="mt-[clamp(2.5rem,5vw,4.5rem)] grid grid-cols-2 gap-x-3 gap-y-6 lg:grid-cols-12 lg:gap-x-4">
          <figure className="col-span-2 flex flex-col lg:col-span-6">
            <div className="grain relative aspect-[3/2] overflow-hidden bg-graphite lg:aspect-auto lg:flex-1">
              <RawPhoto src={wide.src} alt={wide.alt} sizes="(min-width: 1024px) 46vw, 100vw" position={wide.position} />
            </div>
            <figcaption className="label mt-3 text-silver">{wide.who}</figcaption>
          </figure>
          {tall.map((s) => (
            <figure key={s.src} className="flex flex-col lg:col-span-3">
              <div className="grain relative aspect-[2/3] overflow-hidden bg-graphite">
                <RawPhoto src={s.src} alt={s.alt} sizes="(min-width: 1024px) 23vw, 50vw" position={s.position} />
              </div>
              <figcaption className="label mt-3 text-silver">{s.who}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
