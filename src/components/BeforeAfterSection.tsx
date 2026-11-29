import { getBeforeAfterPairs } from "@/lib/beforeAfter";
import { BeforeAfterGallery } from "./BeforeAfter";
import { SectionHeader } from "./SectionHeader";

export async function BeforeAfterSection() {
  const pairs = await getBeforeAfterPairs();
  if (!pairs.length) return null;
  return (
    <section id="before-after" className="bg-ink py-24 md:py-32">
      <div className="gutter">
        <SectionHeader label="Before / after" meta={`${pairs.length} ${pairs.length === 1 ? "pair" : "pairs"}`} />
        <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-12 md:items-end">
          <h2 className="display display-lg text-paper md:col-span-8">Same car. A few hours apart.</h2>
          <p className="max-w-[36ch] text-[1.0625rem] leading-[1.5] text-silver md:col-span-4">
            Drag across the frame. Nothing is retouched.
          </p>
        </div>
        <div className="mt-12 md:mt-16">
          <BeforeAfterGallery pairs={pairs} />
        </div>
      </div>
    </section>
  );
}
