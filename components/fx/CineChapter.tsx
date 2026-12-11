import Link from "next/link";
import CineBg from "./CineBg";
import Reveal from "@/components/site/Reveal";
import { ArrowRight } from "@/components/site/Icons";

const stats = [
  { k: "01", v: "Own products", d: "Saafera, built and run in-house" },
  { k: "02", v: "Client platforms", d: "Web apps, mobile and systems" },
  { k: "03", v: "Template library", d: "Launch-ready starting points" },
];

/** Full-viewport film chapter that follows the Rex showcase. */
export default function CineChapter() {
  return (
    <section className="cine-chapter" aria-labelledby="chapter-title">
      <CineBg film="portal" />
      <div className="wrap cine-chapter__in">
        <Reveal>
          <span className="label label--void">Chapter 02 / The other side</span>
        </Reveal>
        <h2 id="chapter-title" className="cine-chapter__title">
          <Reveal as="span" variant="mask">
            Every product starts
          </Reveal>
          <Reveal as="span" variant="mask" delay={110}>
            <em>as a door.</em>
          </Reveal>
        </h2>
        <div className="cine-chapter__foot">
          <Reveal delay={160}>
            <p className="cine-chapter__lead">
              We walk through it with you — from the first sketch to a product people use every
              day. Design, engineering and launch under one roof.
            </p>
            <Link href="/work" className="btn btn--accent" style={{ marginTop: 26 }}>
              See what we built
              <ArrowRight className="btn__arrow" />
            </Link>
          </Reveal>
          <ul className="cine-chapter__stats">
            {stats.map((x, i) => (
              <Reveal as="li" key={x.k} delay={200 + i * 90}>
                <span>{x.k}</span>
                <strong>{x.v}</strong>
                <em>{x.d}</em>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
