import Link from "next/link";
import fs from "node:fs";
import path from "node:path";
import Reveal from "@/components/site/Reveal";
import SplitText from "@/components/fx/SplitText";
import Marquee from "@/components/fx/Marquee";
import HeroMedia from "@/components/fx/HeroMedia";
import Aurora from "@/components/fx/Aurora";
import { ArrowRight, ArrowUpRight } from "@/components/site/Icons";
import { capabilities } from "@/lib/content";
import s from "./Hero.module.css";

const has = (f: string) => fs.existsSync(path.join(process.cwd(), "public/hero", f));

const hud = [
  { k: "Product 01", v: "Saafera" },
  { k: "Disciplines", v: "05" },
  { k: "Templates", v: "10" },
];

export default function Hero() {
  const light = has("hero-light.mp4");
  const dark = has("hero-dark.mp4");
  const video = light || dark;
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.bg} aria-hidden>
        {video ? <HeroMedia light={light} dark={dark} /> : <Aurora className={s.aurora} />}
        {!video && <span className={s.grid} />}
        <span className={s.vignette} data-video={video} />
      </div>

      <div className="wrap">
        <div className={s.copy}>
          <Reveal className={s.eyebrow} delay={40}>
            <span className={s.badge}>
              <span className="dot-live" aria-hidden />
              Rexovi Technologies
            </span>
            <span className={s.eyebrowTxt}>Digital product company</span>
          </Reveal>

          <h1 id="hero-title" className={s.title}>
            <SplitText as="span" text="We build digital" delay={120} />
            <SplitText as="span" text="products people" delay={420} />
            <SplitText as="span" text="remember." delay={720} className={s.grad} />
          </h1>

          <Reveal delay={900}>
            <p className={s.lead}>
              Websites, mobile apps and digital products engineered with obsessive craft — from first
              sketch to a launch that turns ambitious ideas into powerful experiences.
            </p>
          </Reveal>

          <Reveal className={s.actions} delay={1000}>
            <Link href="/contact" className="btn btn--accent btn--glow">
              Start a Project
              <ArrowRight className="btn__arrow" />
            </Link>
            <Link href="/work" className="btn btn--ghost">
              Explore Our Work
              <ArrowUpRight className="btn__arrow" />
            </Link>
          </Reveal>
        </div>

        <Reveal className={s.hud} delay={1150}>
          {hud.map((h) => (
            <div key={h.k} className={s.hudItem}>
              <span className={s.hudK}>{h.k}</span>
              <span className={s.hudV}>{h.v}</span>
            </div>
          ))}
          <span className={s.scroll} aria-hidden>
            <i /> Scroll
          </span>
        </Reveal>
      </div>

      <div className={s.rail}>
        <Marquee items={[...capabilities]} />
      </div>
    </section>
  );
}
