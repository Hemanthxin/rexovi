import CineChapter from "@/components/fx/CineChapter";
import Hero from "@/components/sections/Hero";
import SaaferaSpotlight from "@/components/sections/SaaferaSpotlight";
import Services from "@/components/sections/Services";
import TemplatesTeaser from "@/components/sections/TemplatesTeaser";
import SelectedWork from "@/components/sections/SelectedWork";
import WhyRexovi from "@/components/sections/WhyRexovi";
import RexShowcaseLoader from "@/components/fx/RexShowcaseLoader";
import CTA from "@/components/sections/CTA";

/**
 * Homepage composition.
 *
 * Order encodes the hierarchy the company wants read:
 * Rexovi → Digital Products → Saafera → Services → Templates → Work → Why.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <SaaferaSpotlight />
      <RexShowcaseLoader />
      <CineChapter />
      <Services />
      <TemplatesTeaser />
      <SelectedWork />
      <WhyRexovi />
      <CTA />
    </>
  );
}
