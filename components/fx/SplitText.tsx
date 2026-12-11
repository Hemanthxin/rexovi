"use client";

import { useEffect, useRef, useState, type ElementType } from "react";

/**
 * React Bits–style SplitText: per-character (or per-word) staggered reveal,
 * triggered when scrolled into view. CSS-driven, so it needs no animation lib.
 */
export default function SplitText({
  text,
  as: Tag = "span",
  by = "char",
  delay = 0,
  step = 22,
  className = "",
}: {
  text: string;
  as?: ElementType;
  by?: "char" | "word";
  delay?: number;
  step?: number;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = text.split(" ");
  let n = 0;
  return (
    <Tag ref={ref} className={`split ${on ? "is-in" : ""} ${className}`} aria-label={text}>
      {words.map((w, wi) => (
        <span className="split__word" key={wi} aria-hidden>
          {by === "word" ? (
            <span className="split__ch" style={{ ["--i" as string]: `${delay + n++ * step * 3}ms` }}>
              {w}
            </span>
          ) : (
            [...w].map((c, ci) => (
              <span className="split__ch" key={ci} style={{ ["--i" as string]: `${delay + n++ * step}ms` }}>
                {c}
              </span>
            ))
          )}
          {wi < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
