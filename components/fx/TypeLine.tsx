"use client";

import { useEffect, useState } from "react";

/** Terminal-style rotating line: types a phrase, holds, deletes, moves on. */
export default function TypeLine({ phrases, prefix = "> building" }: { phrases: string[]; prefix?: string }) {
  const [text, setText] = useState(phrases[0]);
  const [reduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (reduced) return;
    let i = 0;
    let n = 0;
    let dir = 1;
    let t = 0;
    const tick = () => {
      const word = phrases[i];
      n += dir;
      setText(word.slice(0, n));
      let wait = dir === 1 ? 70 : 32;
      if (dir === 1 && n === word.length) {
        dir = -1;
        wait = 1500;
      } else if (dir === -1 && n === 0) {
        dir = 1;
        i = (i + 1) % phrases.length;
        wait = 350;
      }
      t = window.setTimeout(tick, wait);
    };
    n = phrases[0].length;
    dir = -1;
    t = window.setTimeout(tick, 1600);
    return () => window.clearTimeout(t);
  }, [phrases, reduced]);

  return (
    <p className="typeline" aria-label={`${prefix} ${phrases.join(", ")}`}>
      <span className="typeline__p">{prefix}</span> <span aria-hidden>{text}</span>
      <i className="typeline__c" aria-hidden />
    </p>
  );
}
