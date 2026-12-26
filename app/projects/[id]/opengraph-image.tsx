import { notFound } from "next/navigation";

import { getProject } from "@/data/projects";
import { site } from "@/data/site";
import { shareCard, shareCardSize } from "@/lib/share-card";

export const alt = "Project by Diego Gonzalez";
export const size = shareCardSize;
export const contentType = "image/png";

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const project = getProject((await params).id);
  if (!project) notFound();
  return shareCard({ title: project.title, subtitle: site.name });
}
