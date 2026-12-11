"use client";

import { useEffect, useRef } from "react";
import s from "./HeroMedia.module.css";

/**
 * Full-bleed cinematic background (MotionSites free templates: "Creative Studio"
 * for light, "Cognitra" for dark). Both clips are muted, looping and inline;
 * theme attribute cross-fades them. Pauses off-screen and for reduced motion.
 */
export default function HeroMedia() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const vids = [...el.querySelectorAll("video")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      vids.forEach((v) => v.pause());
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      vids.forEach((v) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className={s.root} aria-hidden>
      <video className={s.light} poster="/hero/hero-light.jpg" autoPlay muted loop playsInline preload="auto">
        {/* 4K master for large screens, 1080p for phones/tablets */}
        <source src="/hero/hero-light-1080.mp4" media="(max-width: 1100px)" type="video/mp4" />
        <source src="/hero/hero-light.mp4" type="video/mp4" />
      </video>
      <video className={s.dark} poster="/hero/hero-dark.jpg" autoPlay muted loop playsInline preload="metadata">
        <source src="/hero/hero-dark.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
