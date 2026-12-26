import type { Metadata } from "next";
import { PlaneTakeoff } from "lucide-react";

import { PageShell } from "@/components/PageShell";
import { ProjectDeck } from "@/components/ProjectDeck";
import { demoFiles } from "@/lib/demos";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <PageShell title="Departures" subtitle="(Projects)" icon={PlaneTakeoff}>
      <ProjectDeck demoFiles={demoFiles()} />
    </PageShell>
  );
}
