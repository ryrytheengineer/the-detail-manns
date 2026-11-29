import { RawPhoto } from "./Photo";
import { SectionHeader } from "./SectionHeader";
import { Wipe } from "./Wipe";

const steps = [
  { title: "Request", body: "Send the vehicle, the service and the day you want. The calendar shows which days are open. Quotes are free." },
  { title: "Quote", body: "Josh replies with a price and confirms the day." },
  { title: "Detail", body: "Josh comes to you. Empty the car first, then the work is done by hand with the right product for each surface." },
  { title: "Walkaround", body: "The finished car is filmed. Those clips are the footage on this page." },
];

export function Process() {
  return (
    <section className="bg-ink py-24 md:py-32">
      <div className="gutter">
        <SectionHeader label="Process" meta={`${steps.length} steps`} />
        <div className="mt-10 grid gap-x-12 gap-y-10 md:mt-14 md:grid-cols-12 md:items-end">
          <h2 className="display display-xl text-paper md:col-span-5">We come to you.</h2>
          <figure className="md:col-span-7">
            <Wipe className="grain aspect-[16/10] bg-graphite">
              <RawPhoto
                src="/images/van-front.jpg"
                alt="The Detail Manns van: black with amber and white striping, the name and phone number on the side"
                sizes="(min-width: 768px) 58vw, 100vw"
                position="50% 50%"
              />
            </Wipe>
            <figcaption className="label mt-3 text-silver">The van. Everything needed for the job arrives in it.</figcaption>
          </figure>
        </div>
        <ol className="mt-12 grid gap-x-8 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t border-line py-6">
              <p className="meta tabular-nums text-silver">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="display mt-8 text-[2rem] text-paper">{step.title}</h3>
              <p className="mt-3 max-w-[30ch] text-[0.9375rem] leading-[1.5] text-silver">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
