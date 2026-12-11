import Link from "next/link";
import Reveal from "@/components/site/Reveal";
import HeroMedia from "@/components/fx/HeroMedia";
import HeroStage from "@/components/fx/HeroStage";
import TypeLine from "@/components/fx/TypeLine";
import Marquee from "@/components/fx/Marquee";
import BlurText from "@/components/reactbits/BlurText";
import Magnet from "@/components/reactbits/Magnet";
import { ArrowRight, ArrowUpRight } from "@/components/site/Icons";
import { capabilities } from "@/lib/content";
import s from "./Hero.module.css";

const hud = [
  { k: "Product 01", v: "Saafera" },
  { k: "Disciplines", v: "05" },
  { k: "Templates", v: "10" },
];

export default function Hero() {
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.bg} aria-hidden>
        <HeroMedia />
        <span className={s.vignette} />
      </div>

      <div className={`wrap ${s.grid2}`}>
        <div className={s.copy}>
          <Reveal className={s.eyebrow} delay={40}>
            <span className={s.badge}>
              <span className="dot-live" aria-hidden />
              Rexovi Technologies
            </span>
            <span className={s.eyebrowTxt}>Digital product company</span>
          </Reveal>

          <h1 id="hero-title" className={s.title}>
            <BlurText text="We build digital" delay={90} animateBy="words" direction="bottom" trigger="load" blur={12} className={s.line} />
            <BlurText text="products people" delay={90} animateBy="words" direction="bottom" trigger="load" blur={12} className={s.line} />
            <BlurText text="remember." delay={90} animateBy="words" direction="bottom" trigger="load" blur={12} className={`${s.line} ${s.grad}`} />
          </h1>

          <Reveal delay={640}>
            <TypeLine phrases={["websites that convert", "mobile apps people keep", "AI-powered products", "design systems that scale"]} />
          </Reveal>

          <Reveal delay={700}>
            <p className={s.lead}>
              Websites, mobile apps and digital products, built carefully from first sketch to launch.
              We turn ambitious ideas into products people use and come back to.
            </p>
          </Reveal>

          <Reveal className={s.actions} delay={800}>
            <Magnet padding={60} magnetStrength={4}>
              <Link href="/contact" className="btn btn--accent">
                Start a Project
                <ArrowRight className="btn__arrow" />
              </Link>
            </Magnet>
            <Link href="/work" className="btn btn--ghost">
              Explore Our Work
              <ArrowUpRight className="btn__arrow" />
            </Link>
          </Reveal>
        </div>

        <div className={s.stageCol}>
          <HeroStage />
        </div>

        <Reveal className={s.hud} delay={900}>
          {hud.map((h) => (
            <div key={h.k} className={s.hudItem}>
              <span className={s.hudK}>{h.k}</span>
              <span className={s.hudV}>{h.v}</span>
            </div>
          ))}
        </Reveal>
      </div>

      <div className={s.rail}>
        <Marquee items={[...capabilities]} />
      </div>
    </section>
  );
}
