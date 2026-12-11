import Robot from "./Robot";
import s from "./HeroStage.module.css";

/* Four disciplines orbit the robot — each is a real service, not decoration. */
const chips = [
  { k: "web", label: "Web", icon: <path d="M4 7h16M4 7v10h16V7M4 7l2-3h12l2 3M9 12h6" /> },
  { k: "mobile", label: "Mobile", icon: <path d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2" /> },
  { k: "ai", label: "AI", icon: <path d="M12 3v3M12 18v3M3 12h3M18 12h3M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2M9 9h6v6H9z" /> },
  { k: "ux", label: "UI/UX", icon: <path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3" /> },
] as const;

export default function HeroStage() {
  return (
    <div className={s.stage} aria-hidden="false">
      <div className={s.orbit} aria-hidden>
        {chips.map((c, i) => (
          <span key={c.k} className={s.slot} style={{ ["--i" as string]: i }}>
            <span className={s.chip}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {c.icon}
              </svg>
              {c.label}
            </span>
          </span>
        ))}
      </div>
      <Robot className={s.robot} />
    </div>
  );
}
