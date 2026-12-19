import { site } from "@/config/site";
import { depositPolicy } from "@/lib/policy";

/**
 * What to know before booking: the deposit, moving or cancelling, emptying
 * the car, and travel. Wording and amounts come from site.deposit and
 * site.policies. Takes its colour from the room it is placed in.
 */
export function policyText() {
  const { cleanOut, travel } = site.policies;
  const deposit = depositPolicy();
  return {
    deposit: deposit.holds,
    moving: deposit.moving,
    cleanOut: `Please remove all trash and personal belongings before we arrive. If they are left in the vehicle, ${
      cleanOut.fee ? `a ${cleanOut.fee} clean-out fee` : "a clean-out fee"
    } is added.`,
    travel: `We come to you. Travel is included within ${travel.includedMiles} miles one way${
      travel.from ? ` of ${travel.from}` : ""
    }. Beyond that, ${travel.fee ? `a travel charge of ${travel.fee}` : "a travel charge"} is added to your price.`,
  };
}

export function Policies() {
  const text = policyText();
  const items = [
    ["Price depends on condition", site.policies.condition],
    [`${site.policies.minimum.charge} minimum`, `There is a ${site.policies.minimum.charge} minimum mobile service charge. ${site.policies.minimum.note}`],
    [`$${site.deposit.amount} deposit`, text.deposit],
    ["Moving or cancelling", text.moving],
    ["Empty the car before we arrive", text.cleanOut],
    [`Outside ${site.policies.travel.includedMiles} miles`, text.travel],
  ];
  return (
    <dl className="flex flex-col gap-6 text-[0.9375rem]">
      {items.map(([title, body]) => (
        <div key={title}>
          <dt className="font-medium">{title}</dt>
          <dd className="mt-1 max-w-[46ch] opacity-65">{body}</dd>
        </div>
      ))}
    </dl>
  );
}
