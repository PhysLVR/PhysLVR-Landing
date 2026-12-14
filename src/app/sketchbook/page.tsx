import type { Metadata } from "next";
import { SketchView } from "@/components/views/sketch-view";

export const metadata: Metadata = {
  title: "Sketchbook",
  description: "Pencil & ink — framed in their true ratios: square, A5, A4.",
};

export default function Page() {
  return <SketchView />;
}
