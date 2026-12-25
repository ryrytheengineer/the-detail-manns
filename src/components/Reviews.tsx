import { getRating } from "@/lib/rating";
import { reviews } from "@/data/content";
import { TextLink } from "./Action";

/** What customers say: the Google rating as a sentence, and the excerpts on file, word for word. */
export async function Reviews() {
  const rating = await getRating();
  return (
    <section className="room bg-ink text-paper">
      <div className="gutter grid gap-y-12 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-4">
          <h2 className="display display-xl">
            {rating.value} on {rating.source}, from {rating.count} reviews.
          </h2>
          <p className="mt-6 text-silver">
            As of {rating.asOf}.{" "}
            <TextLink href={rating.url} external className="text-paper">
              Read them on {rating.source}
            </TextLink>
          </p>
        </div>
        <ul className="flex flex-col gap-12 lg:col-span-7 lg:col-start-6">
          {reviews.map((r) => (
            <li key={r.author}>
              <blockquote className="display display-lg max-w-[24ch]">
                “{r.excerpt}
                {r.truncated ? "…" : ""}”
              </blockquote>
              <p className="label mt-4 text-silver">
                {r.author}, {r.date}
              </p>
            </li>
          ))}
          <li className="label max-w-[52ch] text-silver">
            These are the two most recent reviews shown on the current site, cut where it cuts them. The full text
            is on {rating.source}.
          </li>
        </ul>
      </div>
    </section>
  );
}
