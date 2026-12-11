"use client";

import { useEffect, useRef } from "react";

/**
 * Full-bleed cinematic film backdrop (original Rexovi procedural loops). Muted, looping, inline. Drifts and scales with
 * scroll, pauses when off-screen and under reduced motion.
 */
export default function CineBg({
  film,
  className = "",
}: {
  film: "tunnel" | "circuit" | "radar" | "cards" | "pulse" | "beams" | "embers" | "terrain" | "lattice";
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const vid = el.querySelector("video");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = false;
    let raf = 0;

    const frame = () => {
      raf = 0;
      if (!visible) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const t = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
      el.style.setProperty("--cy", `${(t * -7).toFixed(2)}%`);
      el.style.setProperty("--cs", (1.08 - Math.abs(t) * 0.05).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!vid) return;
      if (visible && !reduce) vid.play().catch(() => {});
      else vid.pause();
      if (visible) onScroll();
    });
    io.observe(el);
    if (!reduce) window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={root} className={`cinebg cinebg--${film} ${className}`} aria-hidden>
      <video
        poster={`/film/${film}-dark.jpg`}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
      >
        <source src={`/film/${film}-dark.mp4`} type="video/mp4" />
      </video>
      <span className="cinebg__scrim" />
      <span className="cinebg__grain" />
    </div>
  );
}
