import { site } from "@/data/site";
import { shareCard, shareCardSize } from "@/lib/share-card";

// Middot, not an em dash: section 12 rules them out of site copy.
export const alt = `${site.name} · ${site.hook}`;
export const size = shareCardSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return shareCard({ title: site.name, subtitle: site.hook });
}
