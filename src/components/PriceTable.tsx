import { site } from "@/config/site";
import { sizes, usd, type Rate } from "@/data/services";

/**
 * Prices by vehicle size: one row per package, one column per size.
 * Every table carries the condition note, so no price is read without it.
 */
export function PriceTable({ caption, rates }: { caption: string; rates: Rate[] }) {
  return (
    <div>
      <table className="w-full border-collapse text-left text-[0.9375rem]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-[0.8125rem] text-silver">
            <th scope="col" className="py-2.5 pr-4 font-normal">
              <span className="sr-only">Package</span>
            </th>
            {sizes.map((s) => (
              <th key={s.value} scope="col" className="w-[3.75rem] py-2.5 text-right font-normal sm:w-24">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rates.map((r) => (
            <tr key={r.name} className="border-b border-line align-baseline">
              <th scope="row" className="py-3.5 pr-4 font-normal">
                {r.name}
                {r.note && <span className="mt-0.5 block text-[0.8125rem] text-silver">{r.note}</span>}
              </th>
              {sizes.map((s) => (
                <td key={s.value} className="meta whitespace-nowrap py-3.5 text-right">
                  {usd(r[s.value])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-[0.8125rem] text-silver">{site.policies.condition}</p>
    </div>
  );
}
