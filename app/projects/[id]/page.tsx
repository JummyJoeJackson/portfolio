import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getProject, projects } from "@/data/projects";
import ProjectsPage from "../page";

type Props = { params: Promise<{ id: string }> };

/** Anything that is not a project is a 404 rather than the first ticket. */
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).id);
  if (!project) notFound();
  return { title: project.title, description: project.summary };
}

/** Same page as /projects. The deck reads the URL to pick the front ticket. */
export default ProjectsPage;
