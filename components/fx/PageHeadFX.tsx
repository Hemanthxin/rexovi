/**
 * Shared backdrop for every interior page header: the glass-ring still from
 * the homepage film (drifting slowly, a different crop per page) and an
 * oversized ghost word that slides with scroll.
 */
export default function PageHeadFX({ word, crop = 0 }: { word: string; crop?: 0 | 1 | 2 | 3 }) {
  return (
    <>
      <span className="blueprint" aria-hidden />
      <div className={`phfx phfx--${crop}`} aria-hidden>
        <span className="phfx__img" />
        <span className="phfx__word">{word}</span>
      </div>
    </>
  );
}
