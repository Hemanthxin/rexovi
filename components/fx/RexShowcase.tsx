"use client";

import { useEffect, useRef, useState } from "react";
import RexChat from "./RexChat";
import s from "./RexShowcase.module.css";

/**
 * Scroll-pinned robotics showcase built on the supplied photoreal render of
 * Rex (cut out, 3x upscaled). The camera moves across it with scroll (Lenis),
 * the figure tilts in 3D toward the pointer, drags to orbit, reacts to hover
 * and click, and its eyes, ear ring, chest and hand lights breathe and blink.
 * In dark theme the render is re-graded to black + orange.
 */
const CHAPTERS = [
  { k: "01", t: "Meet Rex", d: "Rexovi's resident AI robot. He reaches out, he looks back, he reacts. Hover him and ask a question." },
  { k: "02", t: "Eyes on every detail", d: "Design reviews at pixel level. Rex notices the 1px misalignment so your customers never have to." },
  { k: "03", t: "A core that keeps thinking", d: "Strategy, product thinking and engineering share one engine. Every decision has to satisfy all three." },
  { k: "04", t: "Hands that ship", d: "Websites, apps and products, built carefully and counted twice. Nothing left loose." },
  { k: "05", t: "Built to launch", d: "From first sketch to shipped product, we keep moving. Fast where it counts, careful where it matters." },
];

// focus point (fractions of the image), zoom, and where in the box it should land
const KEYS = [
  { p: 0.0, fx: 0.5, fy: 0.5, z: 1.0, tx: 0.5, ty: 0.5, rot: 0 },
  { p: 0.16, fx: 0.5, fy: 0.5, z: 1.04, tx: 0.5, ty: 0.5, rot: -2 },
  { p: 0.36, fx: 0.545, fy: 0.24, z: 1.75, tx: 0.5, ty: 0.46, rot: 0 },
  { p: 0.56, fx: 0.64, fy: 0.58, z: 1.55, tx: 0.5, ty: 0.5, rot: 0 },
  { p: 0.76, fx: 0.22, fy: 0.68, z: 1.6, tx: 0.55, ty: 0.5, rot: 2 },
  { p: 0.92, fx: 0.5, fy: 0.55, z: 1.1, tx: 0.5, ty: 0.55, rot: 0 },
  { p: 1.0, fx: 0.5, fy: 0.5, z: 0.96, tx: 0.5, ty: 0.5, rot: 0 },
];
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
function keyAt(p: number) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = ease(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))));
  const L = (x: number, y: number) => x + (y - x) * t;
  return { fx: L(a.fx, b.fx), fy: L(a.fy, b.fy), z: L(a.z, b.z), tx: L(a.tx, b.tx), ty: L(a.ty, b.ty), rot: L(a.rot, b.rot) };
}

export default function RexShowcase() {
  const section = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const fig = useRef<HTMLDivElement>(null);
  const sparks = useRef<HTMLCanvasElement>(null);
  const [chapter, setChapter] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const talking = useRef(false);
  const react = useRef(0);

  useEffect(() => {
    const sec = section.current, bx = box.current, fg = fig.current, cv = sparks.current;
    if (!sec || !bx || !fg || !cv) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = cv.getContext("2d")!;

    let progress = 0, smooth = reduce ? 0.02 : 0, shown = 0, visible = true;
    const mouse = { x: 0, y: 0 }, sm = { x: 0, y: 0 };
    let drag = false, lastX = 0, moved = 0, yaw = 0, yawV = 0, hover = false;

    const onScroll = () => {
      const r = sec.getBoundingClientRect();
      progress = Math.min(1, Math.max(0, -r.top / Math.max(r.height - innerHeight, 1)));
      const c = Math.min(CHAPTERS.length - 1, Math.floor(progress * CHAPTERS.length * 0.999));
      if (c !== shown) { shown = c; setChapter(c); }
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    const onMove = (e: PointerEvent) => { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; };
    addEventListener("pointermove", onMove, { passive: true });

    // hit-test: pointer inside the figure's box and on an opaque-ish area (approx. ellipse of the body)
    const over = (e: PointerEvent) => {
      const r = bx.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      return x > 0.08 && x < 0.9 && y > 0.02 && y < 1;
    };
    const down = (e: PointerEvent) => { drag = true; lastX = e.clientX; moved = 0; bx.setPointerCapture(e.pointerId); bx.style.cursor = "grabbing"; };
    const move = (e: PointerEvent) => {
      if (drag) { const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); yaw = Math.max(-28, Math.min(28, yaw + dx * 0.18)); yawV = dx * 0.18; }
      else { const h = over(e); if (h !== hover) { hover = h; setChatOpen(h); bx.style.cursor = h ? "pointer" : "grab"; } }
    };
    const up = (e: PointerEvent) => { drag = false; bx.style.cursor = hover ? "pointer" : "grab"; if (moved < 6 && over(e)) { react.current = 1; setChatOpen(true); } };
    bx.addEventListener("pointerdown", down);
    bx.addEventListener("pointermove", move);
    bx.addEventListener("pointerup", up);
    const leave = () => { hover = false; };
    bx.addEventListener("pointerleave", leave);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
    io.observe(sec);

    // sparks
    const N = 90;
    const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), v: 0.02 + Math.random() * 0.06, r: 0.6 + Math.random() * 1.6, a: 0.2 + Math.random() * 0.6 }));
    const sizeCv = () => { const d = Math.min(devicePixelRatio, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; };
    sizeCv();
    addEventListener("resize", sizeCv);

    let last = performance.now(), raf = 0, blinkAt = 2, blink = 0;
    const set = (n: string, v: string) => sec.style.setProperty(n, v);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) { last = now; return; }
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const t = now / 1000;
      const e = (k: number) => 1 - Math.pow(k, dt);
      smooth += (progress - smooth) * e(0.0008);
      sm.x += (mouse.x - sm.x) * e(0.003); sm.y += (mouse.y - sm.y) * e(0.003);
      yaw += yawV * 0; yawV *= Math.pow(0.02, dt);
      if (!drag) yaw *= Math.pow(0.2, dt);
      react.current = Math.max(0, react.current - dt * 1.4);
      const k = keyAt(smooth);

      const W = bx.clientWidth, H = bx.clientHeight;
      const X = W * (k.tx - k.z * k.fx), Y = H * (k.ty - k.z * k.fy);
      const bob = reduce ? 0 : Math.sin(t * 1.4) * 5;
      const breathe = reduce ? 1 : 1 + Math.sin(t * 1.4) * 0.004;
      const bounce = Math.sin(react.current * Math.PI) * -18;
      const ry = sm.x * 7 + yaw, rx = -sm.y * 5 + (hover ? -2 : 0);
      fg.style.transform = `translate(${X}px, ${Y + bob + bounce}px) scale(${k.z * breathe}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${k.rot}deg)`;

      // lights
      blinkAt -= dt;
      if (blinkAt < 0) { blink = 0.14; blinkAt = 2.2 + Math.random() * 3.5; }
      blink = Math.max(0, blink - dt);
      const talk = talking.current ? 0.5 + Math.sin(t * 16) * 0.5 : 0;
      const eyeGlow = 0.55 + Math.sin(t * 2.2) * 0.12 + talk * 0.5 + react.current * 0.6 + (hover ? 0.2 : 0);
      set("--eye", eyeGlow.toFixed(3));
      set("--blink", blink > 0 ? "1" : "0");
      set("--pulse", (0.5 + Math.sin(t * 3) * 0.5).toFixed(3));
      set("--hue", (smooth > 0.45 && smooth < 0.7 ? 1 : 0).toString());

      // sparks
      const w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);
      const dark = document.documentElement.dataset.theme === "dark";
      ctx.fillStyle = dark ? "255,150,60" : "244,123,32";
      for (const p of P) {
        p.y -= dt * p.v * (1 + smooth * 3);
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        ctx.fillStyle = `rgba(${dark ? "255,150,60" : "244,123,32"},${p.a * (dark ? 0.9 : 0.7)})`;
        ctx.beginPath();
        ctx.arc(p.x * w + Math.sin(t + p.x * 9) * 6, p.y * h, p.r * (w / 1400 + 0.6), 0, 6.283);
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", sizeCv);
      bx.removeEventListener("pointerdown", down);
      bx.removeEventListener("pointermove", move);
      bx.removeEventListener("pointerup", up);
      bx.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section ref={section} className={s.sec} aria-labelledby="rex-title" id="rex">
      <div className={s.pin}>
        <canvas ref={sparks} className={s.sparks} aria-hidden />
        <div className={s.rings} aria-hidden><i /><i /><i /></div>

        <div ref={box} className={s.box} role="img" aria-label="Rex, a white and orange armoured robot reaching out. Drag to turn him, hover to talk, click to make him react.">
          <div ref={fig} className={s.fig}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${s.img} ${s.imgLight}`} src="/rex/rex.webp" alt="" draggable={false} decoding="async" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${s.img} ${s.imgDark}`} src="/rex/rex-dark.webp" alt="" draggable={false} decoding="async" />
            <span className={`${s.lite} ${s.eyeL}`} />
            <span className={`${s.lite} ${s.eyeR}`} />
            <span className={`${s.cover} ${s.coverL}`} />
            <span className={`${s.cover} ${s.coverR}`} />
            <span className={`${s.lite} ${s.ear}`} />
            <span className={`${s.lite} ${s.chest}`} />
            <span className={`${s.lite} ${s.core}`} />
            <span className={`${s.lite} ${s.palm}`} />
          </div>
        </div>

        <div className={`wrap ${s.overlay}`}>
          <div className={s.copy}>
            <span className={s.kicker}>Rexovi · AI robotics · live</span>
            <h2 id="rex-title" className="sr-only">Meet Rex, the Rexovi robot</h2>
            <div className={s.chapters}>
              {CHAPTERS.map((c, i) => (
                <div key={c.k} className={`${s.chapter} ${i === chapter ? s.on : ""}`} aria-hidden={i !== chapter}>
                  <span className={s.num}>{c.k} / 05</span>
                  <p className={s.title}>{c.t}</p>
                  <p className={s.desc}>{c.d}</p>
                </div>
              ))}
            </div>
            <div className={s.dots} aria-hidden>
              {CHAPTERS.map((c, i) => (
                <i key={c.k} className={i <= chapter ? s.dotOn : ""} />
              ))}
            </div>
          </div>
        </div>

        <RexChat open={chatOpen} onTalking={(v) => { talking.current = v; }} />
        <span className={s.scrollHint} aria-hidden>Scroll · drag · hover to talk</span>
      </div>
    </section>
  );
}
