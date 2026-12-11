import Link from "next/link";
import CineBg from "@/components/fx/CineBg";
import Reveal from "@/components/site/Reveal";
import { ArrowRight, ArrowUpRight } from "@/components/site/Icons";

/** Closing chapter: full-viewport particle-wave film with a giant call to action. */
export default function CTA() {
  return (
    <section className="cine-cta" id="start" aria-labelledby="cta-title">
      <CineBg film="wave" />
      <div className="wrap">
        <Reveal>
          <span className="label label--void">Start here</span>
        </Reveal>
        <h2 id="cta-title">
          <Reveal as="span" variant="mask">
            Have an idea
          </Reveal>
          <Reveal as="span" variant="mask" delay={110}>
            <em>worth building?</em>
          </Reveal>
        </h2>
        <Reveal delay={160}>
          <p>Let&apos;s turn it into something people can use, remember and love.</p>
        </Reveal>
        <Reveal delay={220} className="row" style={{ gap: 14 }}>
          <Link href="/contact" className="btn btn--accent">
            Start a Project
            <ArrowRight className="btn__arrow" />
          </Link>
          <Link href="/contact#talk" className="btn btn--ghost">
            Talk to Rexovi
            <ArrowUpRight className="btn__arrow" />
          </Link>
        </Reveal>
        <Reveal delay={280} className="cine-cta__meta">
          <span>
            <span className="dot-live" aria-hidden /> Open for new projects
          </span>
          <span>Replies within two working days</span>
        </Reveal>
      </div>
    </section>
  );
}
