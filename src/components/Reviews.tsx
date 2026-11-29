import { site } from "@/config/site";
import { reviews } from "@/data/content";
import { TextLink } from "./Action";
import { SectionHeader } from "./SectionHeader";

export function Reviews() {
  const { rating } = site;
  return (
    <section className="bg-ink py-24 md:py-32">
      <div className="gutter">
        <SectionHeader label="Reviews" meta={`${rating.value} from ${rating.count} on ${rating.source}`} />
        <div className="mt-10 grid gap-x-12 gap-y-10 md:mt-14 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="display display-lg text-paper">In customers’ words.</h2>
            <p className="mt-6 max-w-[32ch] text-[1.0625rem] leading-[1.5] text-silver">
              The two most recent reviews shown on the current site, as excerpted there.
            </p>
            <TextLink href={rating.url} external className="mt-5 inline-block text-[0.9375rem] text-paper">
              Read every review on {rating.source}
            </TextLink>
          </div>

          <ul className="border-t border-line md:col-span-7 md:col-start-6">
            {reviews.map((review) => (
              <li key={review.author} className="grid gap-4 border-b border-line py-8 md:grid-cols-[11rem_1fr]">
                <p className="label text-silver">
                  {review.author}
                  <span className="mt-1 block text-silver/70">{review.date}</span>
                </p>
                <blockquote className="text-[1.375rem] font-medium leading-[1.3] tracking-[-0.015em] text-paper md:text-[1.625rem]">
                  {review.excerpt}
                  {review.truncated && <span className="text-silver">…</span>}
                </blockquote>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
