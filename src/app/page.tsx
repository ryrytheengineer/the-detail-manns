import { ComesToYou } from "@/components/ComesToYou";
import { Craft } from "@/components/Craft";
import { Hero } from "@/components/Hero";
import { Proof } from "@/components/Proof";
import { QuoteSection } from "@/components/QuoteSection";
import { Reviews } from "@/components/Reviews";
import { ServiceSelector } from "@/components/ServiceSelector";
import { Walkaround } from "@/components/Walkaround";

/*
 * The homepage, in the order a visitor needs it:
 * who this is, the work, what you can book, proof, the person,
 * how it reaches you, what customers say, and the booking form.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <Walkaround />
      <ServiceSelector />
      <Proof />
      <Craft />
      <ComesToYou />
      <Reviews />
      <QuoteSection />
    </>
  );
}
