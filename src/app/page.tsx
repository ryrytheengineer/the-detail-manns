import { ComesToYou } from "@/components/ComesToYou";
import { Exotics } from "@/components/Exotics";
import { Hero } from "@/components/Hero";
import { Proof } from "@/components/Proof";
import { QuoteSection } from "@/components/QuoteSection";
import { Reviews } from "@/components/Reviews";
import { ServiceSelector } from "@/components/ServiceSelector";
import { Team } from "@/components/Team";
import { Walkaround } from "@/components/Walkaround";

/*
 * The homepage, in the order a visitor needs it:
 * who this is, the work, what you can book, the cars they are trusted
 * with, proof, the team, how it reaches you, what customers say, and the
 * booking form.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <Walkaround />
      <ServiceSelector />
      <Exotics />
      <Proof />
      <Team />
      <ComesToYou />
      <Reviews />
      <QuoteSection />
    </>
  );
}
