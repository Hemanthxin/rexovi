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
    <div className="wrap">
      <div className="film-band">
        <CineBg film={film} />
        <div className="film-band__in">{children}</div>
      </div>
    </div>
  );
}
