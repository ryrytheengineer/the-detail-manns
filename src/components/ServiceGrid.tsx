import Link from "next/link";
import { clips } from "@/data/clips";
import { services } from "@/data/services";
import { Chip } from "./Chip";
import { Clip } from "./Clip";

/**
 * Services as four tall footage tiles. Each sits held back until you reach
 * it, then the 50/50 line wipes across and leaves it at full gloss. The
 * chip names the colour of the car in the clip; an amber bar draws along the bottom.
 */
export function ServiceGrid() {
  return (
    <ul className="grid grid-cols-2 gap-1 lg:grid-cols-4">
      {services.map((s, i) => {
        const paint = clips[s.clip].paint;
        return (
          <li key={s.slug}>
            <Link
              href={`/services#${s.slug}`}
              className="group relative block aspect-[9/16] max-h-[80svh] w-full overflow-hidden bg-graphite focus-visible:outline-offset-[-3px]"
            >
              <Clip id={s.clip} ungraded desktopOnly className="transition-transform duration-[1600ms] ease-out-expo group-hover:scale-[1.04]" />
              <div aria-hidden className="fifty" />
              <span aria-hidden className="fifty-line" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink/60 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink via-ink/55 to-transparent" />
              <div className="absolute inset-x-3 top-3 flex items-baseline justify-between gap-3 md:inset-x-4 md:top-3.5">
                <span className="label tabular-nums text-paper/70">{String(i + 1).padStart(2, "0")}</span>
                <span className="meta text-paper">
                  {s.rates.length ? `From ${s.rates[0].price}` : "Quoted per vehicle"}
                </span>
              </div>
              <div className="absolute inset-x-3 bottom-4 md:inset-x-4 md:bottom-5">
                <Chip name={paint.name} hex={paint.hex} className="text-paper/80" />
                <h3 className="display mt-3 text-[1.5rem] text-paper md:text-[2.25rem]">
                  {s.name}
                </h3>
                <p className="mt-2 hidden max-w-[30ch] text-[0.875rem] leading-[1.45] text-paper/75 md:block">
                  {s.summary}
                </p>
              </div>
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-amber transition-transform duration-[950ms] ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
