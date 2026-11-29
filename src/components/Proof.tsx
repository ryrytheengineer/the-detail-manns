import { getBeforeAfterPairs } from "@/lib/beforeAfter";
import { RawPhoto } from "./Photo";

/**
 * Before and after, as two photographs next to each other.
 *
 * The pair on file was not shot from one fixed spot, so the two frames do
 * not line up. A sliding comparison would imply that they do, so they are
 * simply shown side by side. Pairs dropped into /public/images/before-after
 * appear here automatically (see src/lib/beforeAfter.ts).
 */
export async function Proof() {
  const pairs = await getBeforeAfterPairs();
  if (!pairs.length) return null;

  return (
    <section id="before-after" className="room-sm bg-ink">
      <div className="gutter grid gap-y-5 md:grid-cols-12 md:items-end md:gap-x-8">
        <h2 className="display display-lg text-paper md:col-span-6">Before and after, side by side.</h2>
        <p className="max-w-[40ch] text-silver md:col-span-4 md:col-start-9">
          Each pair is two photographs of the same car. They are not retouched, and they are not lined up after
          the fact.
        </p>
      </div>
      <div className="gutter mt-10 flex flex-col gap-12 md:mt-14">
        {pairs.map((pair) => (
          <figure key={pair.id}>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {(["before", "after"] as const).map((side) => (
                <div key={side} className="grain relative overflow-hidden bg-graphite" style={{ aspectRatio: pair.aspect }}>
                  <RawPhoto
                    src={pair[side].src}
                    alt={`${pair.caption}, ${side}`}
                    sizes="(min-width: 640px) 50vw, 100vw"
                    position={pair[side].position}
                  />
                  <span className="absolute left-3 top-3 bg-ink/80 px-2.5 py-1 text-[0.8125rem] text-paper">
                    {side === "before" ? "Before" : "After"}
                  </span>
                </div>
              ))}
            </div>
            <figcaption className="label mt-3 text-silver">{pair.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
