import type { Metadata } from "next";
import { PlaneTakeoff } from "lucide-react";

import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Not found",
};

export default function NotFound() {
  return (
    <PageShell title="Cancelled" subtitle="(Page not found)" icon={PlaneTakeoff}>
      <p className="text-sm text-muted-foreground">
        This flight is not on the board. Head back to pick another one.
      </p>
    </PageShell>
  );
}
