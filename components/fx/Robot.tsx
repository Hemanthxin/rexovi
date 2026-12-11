"use client";

import { useEffect, useId, useRef, useState } from "react";
import s from "./Robot.module.css";

/**
 * REX — Rexovi's resident robot. Pure SVG, so it stays crisp at any size/DPR.
 * Eyes and head follow the pointer, it blinks, floats, and cheers when clicked.
 */
export default function Robot({
  className = "",
  onCheer,
  label = "Rex, the Rexovi robot",
}: {
  className?: string;
  onCheer?: () => void;
  label?: string;
}) {
  const id = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const [happy, setHappy] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const dx = (px - (r.left + r.width / 2)) / Math.max(r.width * 1.1, 260);
      const dy = (py - (r.top + r.height * 0.42)) / Math.max(r.height * 1.1, 260);
      el.style.setProperty("--ex", Math.max(-1, Math.min(1, dx)).toFixed(3));
      el.style.setProperty("--ey", Math.max(-1, Math.min(1, dy)).toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const cheer = () => {
    setHappy(true);
    onCheer?.();
    window.setTimeout(() => setHappy(false), 1500);
  };

  return (
    <div ref={root} className={`${s.robot} ${className}`} data-happy={happy}>
      <svg
        viewBox="0 0 400 470"
        role="img"
        aria-label={label}
        onClick={cheer}
        className={s.svg}
      >
        <defs>
          <linearGradient id={`${id}h`} x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0" className={s.h1} />
            <stop offset="1" className={s.h2} />
          </linearGradient>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={s.b1} />
            <stop offset="1" className={s.b2} />
          </linearGradient>
          <linearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFC27A" />
            <stop offset="1" stopColor="#F47B20" />
          </linearGradient>
          <radialGradient id={`${id}g`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#F47B20" stopOpacity=".55" />
            <stop offset="1" stopColor="#F47B20" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse className={s.shadow} cx="200" cy="452" rx="118" ry="11" />

        <g className={s.float}>
          {/* body */}
          <path
            d="M92 438 C92 372 130 338 200 338 C270 338 308 372 308 438 C308 452 296 458 284 458 L116 458 C104 458 92 452 92 438 Z"
            fill={`url(#${id}b)`}
            className={s.edge}
          />
          <circle cx="200" cy="398" r="24" className={s.socket} />
          <circle cx="200" cy="398" r="16" fill="none" stroke="#F47B20" strokeOpacity=".5" strokeWidth="2" />
          <circle cx="200" cy="398" r="9" fill="#F47B20" className={s.core} />
          <path d="M128 372 Q150 352 176 348" className={s.seam} />
          <path d="M272 372 Q250 352 224 348" className={s.seam} />

          {/* neck */}
          <rect x="176" y="296" width="48" height="50" rx="14" className={s.neck} />

          {/* head (tilts with the pointer) */}
          <g className={s.head}>
            <line x1="200" y1="110" x2="200" y2="72" className={s.antenna} />
            <circle cx="200" cy="62" r="22" fill={`url(#${id}g)`} className={s.halo} />
            <circle cx="200" cy="62" r="9" fill="#F47B20" />
            <circle cx="200" cy="62" r="9" fill="none" stroke="#F47B20" strokeWidth="2" className={s.ping} />

            <circle cx="58" cy="208" r="25" className={s.ear} />
            <circle cx="58" cy="208" r="10" fill="none" stroke="#F47B20" strokeWidth="4" />
            <circle cx="342" cy="208" r="25" className={s.ear} />
            <circle cx="342" cy="208" r="10" fill="none" stroke="#F47B20" strokeWidth="4" />

            <rect x="66" y="108" width="268" height="202" rx="78" fill={`url(#${id}h)`} className={s.edge} />
            <path d="M104 132 Q200 108 296 132" className={s.gloss} />

            <rect x="96" y="146" width="208" height="126" rx="54" className={s.visor} />
            <path d="M118 172 Q168 154 214 160" className={s.sheen} />

            <g className={s.eyes}>
              <g className={s.open}>
                <ellipse cx="158" cy="206" rx="19" ry="25" fill={`url(#${id}e)`} className={s.eye} />
                <ellipse cx="242" cy="206" rx="19" ry="25" fill={`url(#${id}e)`} className={s.eye} />
                <circle cx="151" cy="197" r="5" fill="#fff" fillOpacity=".85" />
                <circle cx="235" cy="197" r="5" fill="#fff" fillOpacity=".85" />
              </g>
              <g className={s.glad}>
                <path d="M136 216 Q158 186 180 216" className={s.arc} />
                <path d="M220 216 Q242 186 264 216" className={s.arc} />
              </g>
              <path d="M180 248 Q200 262 220 248" className={s.mouth} />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
