import type { ReactNode } from "react";
import CineBg from "./CineBg";

/** Dark film header band for a section whose body stays on paper. */
export default function FilmBand({
  film,
  children,
}: {
  film: "tunnel" | "circuit" | "radar" | "cards";
  children: ReactNode;
}) {
  return (
    <div className="film-band">
      <CineBg film={film} />
      <div className="wrap film-band__in">{children}</div>
    </div>
  );
}
