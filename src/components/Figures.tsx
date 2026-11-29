import { site } from "@/config/site";
import { credentials } from "@/data/content";
import { fullDetailRates, services } from "@/data/services";

/** Four facts, all read from the config and data files. Nothing typed in by hand. */
export function Figures() {
  const published =
    services.reduce((n, s) => n + s.rates.length + (s.addOns?.length ?? 0), 0) + fullDetailRates.length;
  const figures = [
    { value: site.rating.value, label: `${site.rating.source} rating, ${site.rating.asOf}` },
    { value: String(site.rating.count), label: `${site.rating.source} reviews` },
    { value: String(credentials.length), label: "Care Tech training certificates" },
    { value: String(published), label: "Published services and add-ons" },
  ];
  return (
    <section aria-label="At a glance" className="border-b border-line bg-ink pt-2">
      <dl className="gutter grid grid-cols-2 lg:grid-cols-4">
        {figures.map((f, i) => (
          <div
            key={f.label}
            className={`flex flex-col-reverse justify-end gap-3 border-line py-8 lg:py-10 ${
              i % 2 ? "border-l pl-5 lg:pl-8" : ""
            } ${i >= 2 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-8" : ""}`}
          >
            <dt className="label max-w-[22ch] text-silver">{f.label}</dt>
            <dd className="display text-[clamp(3.5rem,7vw,7rem)] leading-[0.9] tabular-nums text-paper">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
