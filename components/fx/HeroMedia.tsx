"use client";

import { useEffect, useRef } from "react";
import s from "./HeroMedia.module.css";

/**
 * Full-bleed cinematic background. Two clips (light/dark theme) are layered and
 * cross-faded by the theme attribute; both are muted, looping, inline.
 * Pauses off-screen, and for reduced-motion users shows the poster only.
 */
export default function HeroMedia({ light, dark }: { light: boolean; dark: boolean }) {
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
      {light && (
        <video className={s.light} src="/hero/hero-light.mp4" poster="/hero/hero-light.jpg" autoPlay muted loop playsInline preload="metadata" />
      )}
      {dark && (
        <video className={s.dark} src="/hero/hero-dark.mp4" poster="/hero/hero-dark.jpg" autoPlay muted loop playsInline preload="metadata" />
      )}
    </div>
  );
}
