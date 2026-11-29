import { site } from "@/config/site";

/**
 * The deposit terms, in one place, so the form, the services page, the
 * confirmation page and the Stripe payment page all say the same thing.
 * Amounts and the notice period come from site.deposit.
 */
export function depositPolicy() {
  const { amount, countsTowardTotal, rescheduleNoticeHours: hours } = site.deposit;
  const money = `$${amount}`;
  const holds = `A ${money} deposit holds your day.${countsTowardTotal ? " It comes off the final price." : ""}`;
  const moving = `To move your day, tell Josh at least ${hours} hours before the appointment and the deposit moves with it. With less notice, or if you cancel, the deposit is not refunded. If Josh cannot make the day, it is refunded in full.`;
  return { money, holds, moving, terms: `${holds} ${moving}` };
}
