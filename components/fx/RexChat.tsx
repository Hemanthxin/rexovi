"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { askRex, SUGGESTIONS, type Answer } from "@/lib/rexAnswers";
import s from "./RexChat.module.css";

interface Msg { who: "rex" | "you"; text: string; links?: Answer["links"] }

/**
 * Rex's speech bubble + search box. Opens when the pointer reaches the robot
 * (or he is clicked), types his reply out, and can read it aloud (opt-in).
 */
export default function RexChat({ open, onTalking }: { open: boolean; onTalking: (v: boolean) => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([{ who: "rex", text: "Hi, I'm Rex! Ask me about Rexovi, or any technology, and I'll look it up." }]);
  const [tp, setTp] = useState({ i: 0, n: 0 });
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState(false);
  const [stay, setStay] = useState(false);
  const [val, setVal] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(0);
  const leave = useRef<number>(0);

  // keep open a moment after the pointer leaves the robot, and while engaged
  useEffect(() => {
    window.clearTimeout(leave.current);
    if (!open) leave.current = window.setTimeout(() => setStay(false), 7000);
    return () => window.clearTimeout(leave.current);
  }, [open]);
  // Opened by the robot: remember it, so moving toward the card does not close it.
  if (open && !stay) setStay(true);

  // typewriter for the newest Rex message
  const last = msgs[msgs.length - 1];
  useEffect(() => {
    if (last.who !== "rex") return;
    let i = 0;
    onTalking(true);
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      i += 2;
      setTp({ i: msgs.length - 1, n: i });
      if (i >= last.text.length) { window.clearInterval(timer.current); onTalking(false); }
    }, 16);
    if (voice && "speechSynthesis" in window) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(last.text);
      u.rate = 1.02; u.pitch = 0.9;
      speechSynthesis.speak(u);
    }
    return () => { window.clearInterval(timer.current); onTalking(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [msgs]);
  const typed = tp.i === msgs.length - 1 ? last.text.slice(0, tp.n) : "";

  useEffect(() => { listRef.current?.scrollTo({ top: 1e5, behavior: "smooth" }); }, [tp, busy]);

  const send = async (q: string) => {
    const text = q.trim();
    if (!text || busy) return;
    setVal("");
    setStay(true);
    setMsgs((m) => [...m, { who: "you", text }]);
    setBusy(true);
    const a = await askRex(text);
    setBusy(false);
    setMsgs((m) => [...m, { who: "rex", text: a.text, links: a.links }]);
  };

  const shown = open || stay;
  const lastIdx = msgs.length - 1;

  return (
    <div className={`${s.chat} ${shown ? s.on : ""}`} onPointerEnter={() => { window.clearTimeout(leave.current); setStay(true); }} onPointerLeave={() => { window.clearTimeout(leave.current); if (!open && document.activeElement?.tagName !== "INPUT") leave.current = window.setTimeout(() => setStay(false), 2500); }} aria-live="polite">
      <div className={s.head}>
        <span className={s.dot} aria-hidden />
        <span>Ask Rex</span>
        <button type="button" className={s.voice} aria-pressed={voice} onClick={() => { setVoice((v) => !v); if (voice) speechSynthesis?.cancel(); }} title="Read replies aloud">
          {voice ? "Voice on" : "Voice off"}
        </button>
      </div>
      <div className={s.log} ref={listRef}>
        {msgs.map((m, i) => (
          <div key={i} className={`${s.msg} ${m.who === "you" ? s.you : s.rex}`}>
            <p>{i === lastIdx && m.who === "rex" ? typed : m.text}</p>
            {m.links && (i !== lastIdx || typed.length >= m.text.length) && (
              <div className={s.links}>
                {m.links.map((l) =>
                  l.href.startsWith("/") ? (
                    <Link key={l.href + l.label} href={l.href}>{l.label}</Link>
                  ) : (
                    <a key={l.href + l.label} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
                  ),
                )}
              </div>
            )}
          </div>
        ))}
        {busy && <div className={`${s.msg} ${s.rex}`}><p className={s.think}>Searching<i>.</i><i>.</i><i>.</i></p></div>}
      </div>
      {msgs.length < 3 && (
        <div className={s.sugg}>
          {SUGGESTIONS.map((q) => (
            <button key={q} type="button" onClick={() => send(q)}>{q}</button>
          ))}
        </div>
      )}
      <form className={s.form} onSubmit={(e) => { e.preventDefault(); send(val); }}>
        <input value={val} onChange={(e) => setVal(e.target.value)} placeholder="Ask about Rexovi or any technology…" aria-label="Ask Rex a question" maxLength={200} />
        <button type="submit" disabled={busy || !val.trim()}>Ask</button>
      </form>
    </div>
  );
}
