import { site } from "@/config/site";
import { RawPhoto } from "./Photo";

const steps = [
  { title: "Book", body: `Choose the service and an open day on the calendar, and hold it with a $${site.deposit.amount} deposit.` },
  { title: "Confirm", body: "Josh confirms the details and the price for your vehicle. The deposit comes off it." },
  { title: "Detail", body: "Josh comes to you. Empty the car first, then the work is done by hand." },
  { title: "Walkaround", body: "The finished car is filmed. Those clips are the footage on this page." },
];

/** The mobile service: a real photograph of the van, then the four steps of a booking in order. */
export function ComesToYou() {
  const { includedMiles, from, fee } = site.policies.travel;
  return (
    <section className="room bg-ink">
      <div className="gutter grid gap-y-10 md:grid-cols-12 md:items-end md:gap-x-8">
        <figure className="md:col-span-7">
          <div className="grain relative aspect-[3/2] overflow-hidden bg-graphite">
            <RawPhoto
              src="/images/van-front.jpg"
              alt="The Detail Manns van, black with amber and white striping, parked on a residential street"
              sizes="(min-width: 768px) 58vw, 100vw"
              position="50% 55%"
            />
          </div>
        </figure>
        <div className="md:col-span-4 md:col-start-9">
          <h2 className="display display-xl text-paper">We come to you.</h2>
          <p className="lead mt-6 max-w-[34ch] text-silver">
            Josh arrives in the van with what the job needs. You do not have to take the car anywhere.
          </p>
          <p className="mt-4 max-w-[38ch] text-[0.9375rem] text-silver">
            Travel is included within {includedMiles} miles{from ? ` of ${from}` : ""}. Beyond that,{" "}
            {fee ? `a travel charge of ${fee}` : "a travel charge"} is added to your price.
          </p>
        </div>
      </div>

      <ol className="gutter mt-[clamp(3.5rem,8vw,7rem)] grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className="border-t border-line pt-5">
            <p className="label text-silver">{i + 1}</p>
            <h3 className="wide mt-2 text-[1.375rem] text-paper">{s.title}</h3>
            <p className="mt-2 max-w-[32ch] text-[0.9375rem] text-silver">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
