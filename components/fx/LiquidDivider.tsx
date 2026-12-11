/** Two slow, offset waves that read as liquid flowing between sections. */
export default function LiquidDivider({ flip = false }: { flip?: boolean }) {
  return (
    <div className={`liquid${flip ? " liquid--flip" : ""}`} aria-hidden>
      <svg viewBox="0 0 2400 120" preserveAspectRatio="none">
        <path className="w2" fill="currentColor" d="M0 70 C200 20 400 120 600 70 S1000 20 1200 70 S1600 120 1800 70 S2200 20 2400 70 V120 H0Z" />
        <path className="w1" fill="currentColor" d="M0 90 C150 50 450 110 600 80 S1050 40 1200 90 S1650 110 1800 80 S2250 50 2400 90 V120 H0Z" />
      </svg>
    </div>
  );
}
