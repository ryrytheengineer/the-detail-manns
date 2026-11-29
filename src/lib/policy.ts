import { site } from "@/config/site";

/**
 * The deposit terms, in one place, so the form, the services page, the
 * confirmation page and the Stripe payment page all say the same thing.
 * Amounts and the notice period come from site.deposit.
 */
export function depositPolicy() {
  const { amount, countsTowardTotal, noticeHours: hours, noticeAskedHours: asked } = site.deposit;
  const money = `$${amount}`;
  const holds = `A ${money} deposit holds your day.${countsTowardTotal ? " It comes off the final price." : ""}`;
  const moving = `Need to move or cancel? Please give ${hours} to ${asked} hours' notice. With at least ${hours} hours' notice you can pick another day or have the deposit refunded. With less than ${hours} hours' notice, the deposit is not refunded. If Josh cannot make the day, it is refunded in full.`;
  return { money, holds, moving, terms: `${holds} ${moving}` };
}
