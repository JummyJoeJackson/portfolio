import type { Metadata } from "next";
import { ArrowUpRight, PlaneLanding } from "lucide-react";

import { FlapText } from "@/components/FlapText";
import { PageShell } from "@/components/PageShell";
import { Ticket, TicketRoute } from "@/components/Ticket";
import { TicketDeck } from "@/components/TicketDeck";
import { experience } from "@/data/experience";

export const metadata: Metadata = {
  title: "Experience",
};

export default function ExperiencePage() {
  return (
    <PageShell title="Arrivals" subtitle="(Experience)" icon={PlaneLanding}>
      {/*
        One boarding pass per role, dealt as a deck per section 7.3. Every
        field comes from data/experience.ts;
        the date range doubles as the route, which is the one mapping that fits
        rather than being forced, since a job really is a trip between two
        dates. All tickets share a width and a field row, so the values still
        line up down the page.
      */}
      <TicketDeck
        label="Experience tickets"
        names={experience.map((entry) => entry.company)}
      >
        {experience.map((entry) => (
          <Ticket key={entry.id} id={entry.id}>
              <h2 className="text-sm font-medium">
                {entry.link ? (
                  <a
                    href={entry.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    draggable={false}
                    className="group/link rounded-sm hover:underline hover:decoration-1 hover:underline-offset-4"
                  >
                    <FlapText>{entry.company}</FlapText>
                    {/* Marks it as a link without relying on hover. */}
                    <ArrowUpRight
                      aria-hidden
                      className="ml-0.5 inline size-3.5 text-muted-foreground transition-colors group-hover/link:text-foreground"
                    />
                  </a>
                ) : (
                  <FlapText>{entry.company}</FlapText>
                )}
              </h2>
              <p className="text-sm text-muted-foreground">{entry.role}</p>

              <TicketRoute
                start={entry.start}
                end={entry.end}
                location={entry.location}
              />

              <ul className="mt-4 space-y-1.5">
                {entry.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="relative pl-4 text-sm leading-relaxed text-muted-foreground before:absolute before:left-0 before:text-muted-foreground before:content-['·']"
                  >
                    {bullet}
                  </li>
                ))}
              </ul>
          </Ticket>
        ))}
      </TicketDeck>
    </PageShell>
  );
}
