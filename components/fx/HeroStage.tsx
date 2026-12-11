"use client";

import dynamic from "next/dynamic";
import s from "./HeroStage.module.css";

const RobotModel = dynamic(() => import("./RobotModel"), { ssr: false });

/** The 3D robot stands inside the glass rings of the background clip. */
export default function HeroStage() {
  return (
    <div className={s.stage}>
      <RobotModel className={s.canvas} />
      <p className={s.cap}>
        <span className={s.dot} aria-hidden />
        Rex · click to interact
      </p>
    </div>
  );
}
