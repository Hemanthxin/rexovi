"use client";

import { useRef, type ReactNode, type CSSProperties } from "react";

/** React Bits–style SpotlightCard: a radial highlight follows the pointer. */
export default function SpotlightCard({
  children,
  className = "",
  style,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  as?: "div" | "li" | "article";
}) {
  const ref = useRef<HTMLElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <Tag
      ref={ref as never}
      className={`spot ${className}`}
      style={style}
      onPointerMove={onMove}
    >
      {children}
    </Tag>
  );
}
