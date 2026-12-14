import type { Metadata } from "next";
import { AboutView } from "@/components/views/about-view";

export const metadata: Metadata = {
  title: "About",
  description: "A person, in layers.",
};

export default function Page() {
  return <AboutView />;
}
