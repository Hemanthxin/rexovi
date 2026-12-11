"use client";

import { useRef, useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};

/**
 * Sun/moon switch. The knob travels, the sky behind it changes, and the whole
 * page re-paints as a circular wipe that grows from the switch (View
 * Transitions API; plain instant swap where unsupported or reduced-motion).
 */
export default function ThemeToggle() {
  const btn = useRef<HTMLButtonElement>(null);
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme === "dark",
    () => false,
  );

  const flip = () => {
    const next = !dark;
    const d = document.documentElement;
    const apply = () => {
      if (next) d.dataset.theme = "dark";
      else delete d.dataset.theme;
      try {
        localStorage.setItem("rx-theme", next ? "dark" : "light");
      } catch {}
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vt = (document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }).startViewTransition;
    if (!vt || calm || !btn.current) return apply();
    const r = btn.current.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    vt.call(document, apply).ready.then(() => {
      d.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(.22,.68,.24,1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
  };

  return (
    <button
      ref={btn}
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      className="tswitch"
      onClick={flip}
    >
      <span className="tswitch__sky" aria-hidden>
        <i className="tswitch__cloud tswitch__cloud--a" />
        <i className="tswitch__cloud tswitch__cloud--b" />
        <i className="tswitch__star tswitch__star--a" />
        <i className="tswitch__star tswitch__star--b" />
        <i className="tswitch__star tswitch__star--c" />
      </span>
      <span className="tswitch__knob" aria-hidden>
        <i className="tswitch__crater tswitch__crater--a" />
        <i className="tswitch__crater tswitch__crater--b" />
      </span>
    </button>
  );
}
