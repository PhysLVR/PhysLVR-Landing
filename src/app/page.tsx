import type { Metadata } from "next";
import { HomeView } from "@/components/views/home-view";

export const metadata: Metadata = {
  title: "PhysLVR — Design · Content · Code",
};

export default function Page() {
  return <HomeView />;
}
