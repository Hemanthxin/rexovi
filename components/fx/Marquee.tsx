/** React Bits–style LogoLoop / ScrollVelocity-lite: endless, pausable text rail. */
export default function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="mq" aria-hidden>
      <div className="mq__track">
        {row.map((t, i) => (
          <span key={i} className="mq__item">
            {t}
            <i />
          </span>
        ))}
      </div>
    </div>
  );
}
