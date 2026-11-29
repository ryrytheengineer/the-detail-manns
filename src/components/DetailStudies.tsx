import type { PhotoKey } from "@/data/photos";
import { Photo } from "./Photo";
import { Wipe } from "./Wipe";
import { SectionHeader } from "./SectionHeader";

/**
 * Three tight crops of real job photos. The crops are made here (zoom +
 * focus), so the source files stay untouched. Tune `focus` if a crop drifts.
 */
const studies: {
  slot: PhotoKey;
  zoom: number;
  focus: string;
  caption: string;
  className: string;
  ratio: string;
}[] = [
  {
    slot: "hero",
    zoom: 2.3,
    focus: "42% 82%",
    caption: "Wash foam on dark blue paint, mid-detail",
    className: "md:col-span-7 md:row-span-2",
    ratio: "aspect-[4/3] md:aspect-auto md:h-full md:min-h-[34rem]",
  },
  {
    slot: "interiorRed",
    zoom: 2.4,
    focus: "34% 56%",
    caption: "Quilted red leather, after an interior detail",
    className: "md:col-span-5",
    ratio: "aspect-[16/10]",
  },
  {
    slot: "exteriorBlackSuv",
    zoom: 2.6,
    focus: "58% 47%",
    caption: "Black paint, after an exterior detail",
    className: "md:col-span-5",
    ratio: "aspect-[16/10]",
  },
];

export function DetailStudies() {
  return (
    <section className="bg-ink py-24 md:py-32">
      <div className="gutter">
        <SectionHeader label="Close up" meta="Crops from job photos" />
        <h2 className="display display-lg mt-10 max-w-[20ch] text-paper md:mt-14">
          The difference is in the parts most people never look at.
        </h2>
        <div className="mt-12 grid gap-1 md:mt-16 md:grid-cols-12">
          {studies.map((s, i) => (
            <figure key={s.caption} className={`group flex flex-col ${s.className}`}>
              <Wipe delay={i * 0.12} className={`grain flex-1 bg-graphite ${s.ratio}`}>
                <div className="absolute inset-0 transition-transform duration-[1600ms] ease-out-expo group-hover:scale-[1.06]">
                  <Photo slot={s.slot} sizes="(min-width: 768px) 140vw, 240vw" zoom={s.zoom} focus={s.focus} />
                </div>
              </Wipe>
              <figcaption className="label mb-6 mt-3 text-silver md:mb-3">{s.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
