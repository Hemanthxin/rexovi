"use client";
import dynamic from "next/dynamic";
const Companion = dynamic(() => import("./Companion"), { ssr: false });
export default function CompanionLoader() {
  return <Companion />;
}
