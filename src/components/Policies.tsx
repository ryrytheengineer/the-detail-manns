import { site } from "@/config/site";

/** The two things to know before booking. Wording and amounts come from site.policies. */
export function policyText() {
  const { cleanOut, travel } = site.policies;
  return {
    cleanOut: `Please remove all trash and personal belongings before we arrive. If they are left in the vehicle, ${
      cleanOut.fee ? `a ${cleanOut.fee} clean-out fee` : "a clean-out fee"
    } is added.`,
    travel: `We come to you. Travel is included within ${travel.includedMiles} miles${
      travel.from ? ` of ${travel.from}` : ""
    }. Beyond that, ${travel.fee ? `a travel charge of ${travel.fee}` : "a travel charge"} is added to your quote.`,
  };
}

export function Policies({ tone = "paint" }: { tone?: "paint" | "dark" }) {
  const text = policyText();
  const rule = tone === "paint" ? "border-paper/25" : "border-line";
  const body = tone === "paint" ? "text-paper/75" : "text-silver";
  return (
    <div>
      <p className={`label ${body}`}>Before we arrive</p>
      <dl className={`mt-4 border-t ${rule}`}>
        <div className={`border-b ${rule} py-5`}>
          <dt className="wide text-[1.375rem] leading-none text-paper">Empty the car first</dt>
          <dd className={`mt-2 max-w-[44ch] text-[0.9375rem] leading-[1.5] ${body}`}>{text.cleanOut}</dd>
        </div>
        <div className={`border-b ${rule} py-5`}>
          <dt className="wide text-[1.375rem] leading-none text-paper">
            Outside {site.policies.travel.includedMiles} miles
          </dt>
          <dd className={`mt-2 max-w-[44ch] text-[0.9375rem] leading-[1.5] ${body}`}>{text.travel}</dd>
        </div>
      </dl>
    </div>
  );
}
