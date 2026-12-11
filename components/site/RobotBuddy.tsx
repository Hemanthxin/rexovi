"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Robot from "@/components/fx/Robot";

const BY_ROUTE: Record<string, string> = {
  "/": "Hi, I'm Rex. Scroll down and I'll point things out.",
  "/saafera": "Saafera is our first product, built for travel in India.",
  "/templates": "Ten templates. Click one for a live preview.",
  "/work": "Here is what we've shipped.",
  "/about": "Small team, careful work.",
  "/contact": "Tell us the idea. We reply within two working days.",
};
const HOME_SECTIONS = [
  "Hi, I'm Rex. Scroll down and I'll point things out.",
  "Saafera: our own product, live and growing.",
  "Five things we build well.",
  "Premium templates you can launch this week.",
  "Selected work. Click anything.",
  "Why teams stay with us.",
];
const CHEERS = ["Beep boop. Nice click.", "Want to start a project?", "I never sleep. Neither does the build queue.", "Try the sun and moon switch up top."];

/** A small robot guide: eyes follow you, bubble reacts to where you are. */
export default function RobotBuddy() {
  const pathname = usePathname();
  const [msg, setMsg] = useState<string>("");
  const [show, setShow] = useState(false);
  const hide = useRef(0);
  const cheers = useRef(0);

  const say = (m: string, ms = 5200) => {
    setMsg(m);
    setShow(true);
    window.clearTimeout(hide.current);
    hide.current = window.setTimeout(() => setShow(false), ms);
  };

  useEffect(() => {
    const first = window.setTimeout(() => say(BY_ROUTE[pathname] ?? "Hi, I'm Rex."), 2600);
    if (pathname !== "/") return () => window.clearTimeout(first);
    const secs = [...document.querySelectorAll("main > section")];
    let cur = 0;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const i = secs.indexOf(e.target);
          if (i > 0 && i !== cur && HOME_SECTIONS[i]) {
            cur = i;
            say(HOME_SECTIONS[i]);
          }
        });
      },
      { threshold: 0.5 },
    );
    secs.forEach((s) => io.observe(s));
    return () => {
      window.clearTimeout(first);
      io.disconnect();
    };
  }, [pathname]);

  return (
    <div className="buddy" data-show={show}>
      <p className="buddy__bubble" role="status" aria-live="polite">
        {msg}
      </p>
      <Robot className="buddy__bot" onCheer={() => say(CHEERS[cheers.current++ % CHEERS.length], 4200)} label="Rex, our guide robot" />
    </div>
  );
}
