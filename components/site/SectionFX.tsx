"use client";

import { useEffect } from "react";

/**
 * Site-wide motion layer: scroll-progress line, word-by-word blur reveal for
 * display headings, and magnetic pull on buttons. All pointer effects are
 * fine-pointer only; everything is off for reduced-motion.
 */
export default function SectionFX() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

    // progress line
    const bar = document.querySelector<HTMLElement>(".rx-progress");
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty("--sy", String(Math.round(scrollY)));
      bar?.style.setProperty("--p", String(max > 0 ? Math.min(1, scrollY / max) : 0));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });

    // heading words
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("hw-in"); io.unobserve(e.target); } }),
      { threshold: 0.3 },
    );
    if (!reduce) {
      document.querySelectorAll<HTMLElement>(".rx h2.d-lg:not([data-hw])").forEach((h) => {
        h.dataset.hw = "1";
        let i = 0;
        const walk = (node: Node) => {
          [...node.childNodes].forEach((c) => {
            if (c.nodeType === 3) {
              const frag = document.createDocumentFragment();
              (c.textContent ?? "").split(/(\s+)/).forEach((part) => {
                if (!part) return;
                if (/^\s+$/.test(part)) { frag.append(part); return; }
                const sp = document.createElement("span");
                sp.className = "hw";
                sp.style.setProperty("--i", String(i++));
                sp.textContent = part;
                frag.append(sp);
              });
              c.replaceWith(frag);
            } else if (c.nodeType === 1) walk(c);
          });
        };
        walk(h);
      });
      // Observe every split heading — including ones split by an earlier effect run (StrictMode).
      document.querySelectorAll<HTMLElement>(".rx h2.d-lg[data-hw]:not(.hw-in)").forEach((h) => io.observe(h));
    }

    // magnetic buttons
    let hot: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>(".rx .btn");
      if (hot && hot !== b) hot.style.transform = "";
      hot = b;
      if (!b) return;
      const r = b.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      b.style.transform = `translate(${(dx * 10).toFixed(1)}px, ${(dy * 8).toFixed(1)}px)`;
    };
    if (fine && !reduce) addEventListener("pointermove", move, { passive: true });

    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", move);
      io.disconnect();
    };
  }, []);

  return <div className="rx-progress" aria-hidden />;
}
