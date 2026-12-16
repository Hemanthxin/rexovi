import "../fx.css";
import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import LenisProvider from "@/components/site/LenisProvider";
import CursorHalo from "@/components/site/CursorHalo";
import SectionFX from "@/components/site/SectionFX";
import TiltAll from "@/components/site/TiltAll";
import ClickSpark from "@/components/reactbits/ClickSpark";
import RexFull from "@/components/fx/RexFull";
import { LogoGradient } from "@/components/site/Logo";

/**
 * Chrome for the Rexovi site itself.
 *
 * Template previews live in the (preview) group and deliberately render
 * without any of this — a demo site must look like its own product, not like
 * a page inside rexovi.com.
 */

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Rexovi Technologies",
  url: "https://rexovi.com",
  description:
    "Rexovi Technologies is a digital technology company building websites, web applications, mobile applications, UI/UX and digital products.",
  makesOffer: [
    "Website development",
    "Web application development",
    "Mobile application development",
    "UI/UX design",
    "Custom digital products",
    "Website templates",
  ].map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  owns: {
    "@type": "Product",
    name: "Saafera",
    url: "https://saafera.com",
    description:
      "Rexovi's first digital product: smart travel planning for India — discover places, build budget-friendly routes, compare stays and explore festivals and hidden gems.",
  },
};

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="rx">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <LogoGradient />
      <CursorHalo />
      <LenisProvider />
      <TiltAll />
      <SectionFX />
      <Nav />
      <RexFull />
      <ClickSpark sparkColor="#F47B20" sparkSize={9} sparkRadius={22} sparkCount={9} duration={500}>
        <main id="main">{children}</main>
        <Footer />
      </ClickSpark>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
    </div>
  );
}
