import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ModelOverview } from "@/components/landing/ModelOverview";
import { TechStack } from "@/components/landing/TechStack";
import { Footer } from "@/components/layout/Footer";

export function LandingPage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <ModelOverview />
      <TechStack />
      <Footer />
    </>
  );
}
