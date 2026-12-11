"use client";

import { useEffect, useRef } from "react";

/**
 * Big outlined type that slides with scroll and leans into the scroll
 * velocity (React Bits "ScrollVelocity" idea, dependency-free).
 */
export default function ScrollBand({ words, reverse = false }: { words: string[]; reverse?: boolean }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = window.scrollY;
    let vel = 0;
    let x = 0;
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const y = window.scrollY;
      const dv = y - last;
      last = y;
      vel += (dv - vel) * 0.12;
      const half = el.scrollWidth / 2;
      x += (reverse ? 1 : -1) * (0.6 + Math.abs(vel) * 0.35);
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      const skew = Math.max(-14, Math.min(14, vel * (reverse ? 0.5 : -0.5)));
      el.style.transform = `translate3d(${x}px,0,0) skewX(${skew}deg)`;
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reverse]);

  const row = [...words, ...words, ...words, ...words];
  return (
    <div className="sband" aria-hidden>
      <div className="sband__track" ref={track}>
        {row.map((w, i) => (
          <span key={i} className={`sband__w${i % 2 ? " sband__w--solid" : ""}`}>
            {w}
            <b>✦</b>
          </span>
        ))}
      </div>
    </div>
  );
}
