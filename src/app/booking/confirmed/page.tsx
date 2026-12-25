import type { Metadata } from "next";
import { Suspense } from "react";
import { Action, TextLink } from "@/components/Action";
import { ClearSavedBooking } from "@/components/ClearSavedBooking";
import { site } from "@/config/site";
import { longDate } from "@/lib/booking";
import { depositPolicy } from "@/lib/policy";
import { emailBooking } from "@/lib/notify";
import { DEPOSIT_KIND, depositsOn, getSession, type CheckoutSession } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Your booking",
  robots: { index: false, follow: false },
};

type Search = Promise<Record<string, string | string[] | undefined>>;

/**
 * Where Stripe sends a customer after the deposit page. Nothing here is
 * taken on trust: the page asks Stripe about the payment and only says the
 * day is held when Stripe reports the deposit as paid.
 */
export default function ConfirmedPage({ searchParams }: { searchParams: Search }) {
  return (
    <section className="min-h-[92svh] bg-ink pb-24 pt-36 md:pt-48">
      <div className="gutter">
        <Suspense fallback={<p className="lead text-silver">Checking your payment with Stripe…</p>}>
          <Outcome searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function lookUp(id: string | undefined): Promise<CheckoutSession | null> {
  if (!id || !/^cs_[A-Za-z0-9_]+$/.test(id) || !depositsOn()) return null;
  try {
    const session = await getSession(id);
    return session.metadata?.kind === DEPOSIT_KIND ? session : null;
  } catch (err) {
    console.error("[booking] could not look up the deposit:", err);
    return null;
  }
}

function Contact() {
  return (
    <p className="mt-8 flex flex-col gap-1">
      {site.phone.verified && site.phone.value && (
        <a href={site.phoneHref} className="tap wide self-start text-[1.375rem] text-paper underline decoration-paper/25 underline-offset-[0.3em]">
          {site.phone.value}
        </a>
      )}
      <a href={`mailto:${site.email}`} className="tap self-start text-paper underline decoration-paper/25 underline-offset-[0.3em]">
        {site.email}
      </a>
    </p>
  );
}

async function Outcome({ searchParams }: { searchParams: Search }) {
  const { session_id } = await searchParams;
  const session = await lookUp(typeof session_id === "string" ? session_id : undefined);

  if (!session) {
    return (
      <div className="max-w-[46rem]">
        <h1 className="display display-xl text-paper">We could not find that booking.</h1>
        <p className="lead mt-6 max-w-[44ch] text-silver">
          This page could not confirm a deposit. If you were charged, the payment is recorded and Josh can see it:
          call or email him and he will sort it out.
        </p>
        <Contact />
      </div>
    );
  }

  const paid = session.status === "complete" && session.payment_status === "paid";
  if (!paid) {
    return (
      <div className="max-w-[46rem]">
        <h1 className="display display-xl text-paper">The deposit has not been paid.</h1>
        <p className="lead mt-6 max-w-[44ch] text-silver">
          Nothing was charged, so your day is not held yet. Your details are still in the form.
        </p>
        <Action href="/contact?deposit=cancelled#quote" className="mt-10">
          Back to booking
        </Action>
      </div>
    );
  }

  await emailBooking(session);
  const m = session.metadata ?? {};
  const email = session.customer_details?.email ?? session.customer_email;
  const amount = session.amount_total != null ? `$${(session.amount_total / 100).toFixed(2).replace(/\.00$/, "")}` : `$${site.deposit.amount}`;
  const rows: [string, string][] = [
    ["Day", m.date ? `${longDate(m.date)}${m.start_time ? `, starting ${m.start_time}` : ""}` : ""],
    ["Services", [m.service, m.size].filter(Boolean).join(", ")],
    ["Add-ons", m.add_ons && m.add_ons !== "None" ? m.add_ons : ""],
    ["Vehicle", m.vehicle ?? ""],
    ["Listed price", m.listed_price ? `${m.listed_price}${m.add_ons && m.add_ons !== "None" ? ", plus add-ons" : ""}` : ""],
    ["Deposit", `${amount} paid${site.deposit.countsTowardTotal ? ", taken off the price" : ""}`],
  ];

  return (
    <div className="grid gap-y-12 lg:grid-cols-12 lg:gap-x-8">
      <ClearSavedBooking />
      <div className="lg:col-span-6">
        <h1 className="display display-hero text-paper">Your day is held.</h1>
        <p className="lead mt-6 max-w-[40ch] text-silver">
          The deposit is paid{email ? ` and Stripe emails a receipt to ${email}` : ""}. Josh will be in touch to
          confirm the details and the final price.
        </p>
        <p className="mt-8 max-w-[46ch] text-[0.9375rem] text-silver">{depositPolicy().moving}</p>
        <p className="mt-4 max-w-[46ch] text-[0.9375rem] text-silver">
          Photos of the car help Josh prepare. Send them to{" "}
          <TextLink href={`mailto:${site.email}`} className="text-paper">
            {site.email}
          </TextLink>
          .
        </p>
      </div>

      <dl className="self-end border-t border-paper/25 text-[0.9375rem] lg:col-span-5 lg:col-start-8">
        {rows
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-paper/25 py-3.5">
              <dt className="text-silver">{k}</dt>
              <dd className="break-words text-paper">{v}</dd>
            </div>
          ))}
      </dl>
    </div>
  );
}
