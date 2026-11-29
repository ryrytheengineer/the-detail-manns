import { site } from "@/config/site";

/**
 * The two things to know before booking. Wording and amounts come from
 * site.policies. Takes its colour from the room it is placed in.
 */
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

export function Policies() {
  const text = policyText();
  return (
    <dl className="flex flex-col gap-6 text-[0.9375rem]">
      <div>
        <dt className="font-medium">Empty the car before Josh arrives</dt>
        <dd className="mt-1 max-w-[44ch] opacity-65">{text.cleanOut}</dd>
      </div>
      <div>
        <dt className="font-medium">Outside {site.policies.travel.includedMiles} miles</dt>
        <dd className="mt-1 max-w-[44ch] opacity-65">{text.travel}</dd>
      </div>
    </dl>
  );
}
