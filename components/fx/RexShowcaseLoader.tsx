"use client";
import dynamic from "next/dynamic";
const RexShowcase = dynamic(() => import("./RexShowcase"), { ssr: false, loading: () => <div style={{ height: "100vh", background: "#07080c" }} /> });
export default function RexShowcaseLoader() {
  return <RexShowcase />;
}
