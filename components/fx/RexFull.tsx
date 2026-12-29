"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { askRex, SUGGESTIONS, type Link } from "@/lib/rexAnswers";
import s from "./RexFull.module.css";

interface Msg { who: "you" | "rex"; text: string; links?: Link[] }
const GREETING = "Hi, I'm Rex. Ask me anything about Rexovi, or any technology, and I'll answer right here.";

/** Full-screen conversation with Rex: he fills the stage and speaks every reply. */
export default function RexFull() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ who: "rex", text: GREETING }]);
  const [typing, setTyping] = useState({ idx: -1, n: 0 });
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState(false);
  const [val, setVal] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef(0);
  const greeted = useRef(false);

  const startTyping = useCallback((idx: number) => setTyping({ idx, n: 0 }), []);

  const openChat = () => {
    setOpen(true);
    if (!greeted.current) { greeted.current = true; startTyping(0); }
    else setTyping({ idx: -1, n: 0 });
  };
  const close = useCallback(() => {
    setOpen(false);
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }, []);

  // typewriter + optional voice for the line Rex is currently saying
  useEffect(() => {
    if (!open || typing.idx < 0) return;
    const text = msgs[typing.idx]?.text ?? "";
    if (voice && typing.n === 0 && "speechSynthesis" in window) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.02; u.pitch = 0.9;
      speechSynthesis.speak(u);
    }
    if (typing.n >= text.length) return;
    timer.current = window.setTimeout(() => setTyping((t) => ({ ...t, n: Math.min(text.length, t.n + 2) })), 18);
    return () => window.clearTimeout(timer.current);
  }, [open, typing, msgs, voice]);

  // lock page scroll, Esc to close, focus the field
  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("rexfull-lock");
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    // Touch screens: never auto-focus, it would open the keyboard over the chat.
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const t = fine ? window.setTimeout(() => input.current?.focus(), 500) : 0;
    return () => {
      document.documentElement.classList.remove("rexfull-lock");
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, close]);

  // Phones: the overlay always covers the whole screen; only its content is fitted
  // to the area above the keyboard (--vvt / --vvh), so the page can never show.
  useEffect(() => {
    const vv = window.visualViewport;
    const el = overlay.current;
    if (!open || !vv || !el) return;
    const fit = () => {
      if (vv.scale > 1.01) return; // pinch-zoom, not a keyboard
      const keyboard = el.clientHeight - vv.height > 120;
      el.style.setProperty("--vvh", `${vv.height}px`);
      el.style.setProperty("--vvt", `${Math.max(0, vv.offsetTop)}px`);
      el.toggleAttribute("data-compact", keyboard || vv.height < 520);
    };
    // Some phones report the final size late or skip an event: follow the
    // keyboard animation frame by frame whenever the field gains or loses focus.
    let raf = 0;
    const follow = () => {
      const end = performance.now() + 900;
      cancelAnimationFrame(raf);
      const step = () => { fit(); if (performance.now() < end) raf = requestAnimationFrame(step); };
      step();
    };
    // Dragging the chat must not pan the screen away from the keyboard.
    const hold = (e: TouchEvent) => {
      if (e.touches.length > 1) return;
      const area = (e.target as Element).closest<HTMLElement>("[data-scroll]");
      const scrolls = area && (area.scrollHeight > area.clientHeight + 1 || area.scrollWidth > area.clientWidth + 1);
      if (!scrolls && e.cancelable) e.preventDefault();
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    el.addEventListener("focusin", follow);
    el.addEventListener("focusout", follow);
    el.addEventListener("touchmove", hold, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
      el.removeEventListener("focusin", follow);
      el.removeEventListener("focusout", follow);
      el.removeEventListener("touchmove", hold);
    };
  }, [open]);

  // robot follows the pointer
  useEffect(() => {
    if (!open) return;
    const el = stage.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      el.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [open]);

  const send = async (q: string) => {
    const text = q.trim();
    if (!text || busy) return;
    setVal("");
    setMsgs((m) => [...m, { who: "you", text }]);
    setBusy(true);
    const a = await askRex(text);
    setBusy(false);
    setMsgs((m) => {
      startTyping(m.length);
      return [...m, { who: "rex", text: a.text, links: a.links }];
    });
  };

  const lastRex = [...msgs].map((m, i) => ({ m, i })).reverse().find((x) => x.m.who === "rex");
  const talking = !!lastRex && typing.idx === lastRex.i && typing.n < lastRex.m.text.length;
  const asked = [...msgs].reverse().find((m) => m.who === "you");

  return (
    <>
      <button type="button" className={`${s.fab} ${open ? s.fabHide : ""}`} onClick={openChat} aria-label="Chat with Rex">
        <span className={s.fabFace} aria-hidden />
        <span className={s.fabText}>Chat with Rex</span>
        <span className={s.fabPing} aria-hidden />
      </button>

      {open && (
        <div ref={overlay} className={s.overlay} role="dialog" aria-modal="true" aria-label="Chat with Rex" data-lenis-prevent>
          <video className={s.film} src="/film/pulse-dark.mp4" autoPlay muted loop playsInline aria-hidden />
          <span className={s.shade} aria-hidden />

          <div className={s.fit}>
            <button type="button" className={s.close} onClick={close} aria-label="Close chat">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 3l12 12M15 3L3 15" /></svg>
            </button>
            <button type="button" className={s.voice} onClick={() => { setVoice((v) => !v); if ("speechSynthesis" in window) speechSynthesis.cancel(); }} aria-pressed={voice}>
              Voice {voice ? "on" : "off"}
            </button>

            <div ref={stage} className={`${s.stage} ${talking ? s.talk : ""}`}>
              <div className={s.halo} aria-hidden />
              <div className={s.box}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={`${s.img} ${s.imgLight}`} src="/rex/rex.webp" alt="Rex, the Rexovi robot" draggable={false} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={`${s.img} ${s.imgDark}`} src="/rex/rex-dark.webp" alt="" aria-hidden draggable={false} />
                <i className={`${s.lite} ${s.eyeL}`} />
                <i className={`${s.lite} ${s.eyeR}`} />
                <i className={`${s.lite} ${s.ear}`} />
                <i className={`${s.lite} ${s.chest}`} />
              </div>
            </div>

            <div className={s.panel}>
              <div className={s.said} data-scroll aria-live="polite">
                <span className={s.who}>Rex</span>
                {busy ? (
                  <p className={s.line}><span className={s.dots}><i /><i /><i /></span></p>
                ) : lastRex ? (
                  <p className={s.line}>
                    {typing.idx === lastRex.i ? lastRex.m.text.slice(0, typing.n) : lastRex.m.text}
                    {talking && <b className={s.caret} aria-hidden />}
                  </p>
                ) : null}
                {!busy && lastRex?.m.links && !talking && (
                  <div className={s.links}>
                    {lastRex.m.links.map((l) => (
                      <a key={l.href + l.label} href={l.href} onClick={() => l.href.startsWith("/") && close()} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{l.label} <span aria-hidden>↗</span></a>
                    ))}
                  </div>
                )}
              </div>

              {asked && (
                <div className={s.you}>
                  <span className={s.who}>You asked</span>
                  <p>{asked.text}</p>
                </div>
              )}

              <div className={s.chips} data-scroll>
                {SUGGESTIONS.map((q) => (
                  <button key={q} type="button" onClick={() => send(q)} disabled={busy}>{q}</button>
                ))}
              </div>

              <form className={s.form} onSubmit={(e) => { e.preventDefault(); send(val); }}>
                <input ref={input} value={val} onChange={(e) => setVal(e.target.value)} placeholder="Ask Rex anything…" aria-label="Your question" autoComplete="off" />
                <button type="submit" disabled={busy || !val.trim()}>Send</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
