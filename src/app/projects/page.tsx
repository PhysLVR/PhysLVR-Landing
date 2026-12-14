import type { Metadata } from "next";
import { ProjectsView } from "@/components/views/projects-view";

export const metadata: Metadata = {
  title: "Projects",
  description: "How a thing was made, and who can see it — both are written on every card.",
};

export default function Page() {
  return <ProjectsView />;
}
