"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import { useCallback, useState } from "react";

import { FlapText } from "@/components/FlapText";
import { GateScreen, type Demo } from "@/components/GateScreen";
import { Ticket, TicketField, TicketRoute } from "@/components/Ticket";
import { TicketDeck } from "@/components/TicketDeck";
import { projects } from "@/data/projects";

const names = projects.map((project) => project.title);

/** The address bar follows the front ticket, so it is always the share link. */
function showInAddressBar(index: number) {
  window.history.replaceState(null, "", `/projects/${projects[index].id}`);
}

export function ProjectDeck({ demoFiles }: { demoFiles: string[] }) {
  /*
    The opening ticket comes from the URL rather than a prop. Coming back with
    the browser's back button restores the address the deck last set, but not
    the props of the page it was first loaded from.
  */
  const pathname = usePathname();
  const [initialIndex] = useState(() =>
    Math.max(0, projects.findIndex(({ id }) => pathname === `/projects/${id}`)),
  );
  const [open, setOpen] = useState<Demo | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <>
      <TicketDeck
        label="Project tickets"
        names={names}
        initialIndex={initialIndex}
        onIndexChange={showInAddressBar}
      >
        {projects.map((project) => {
          const { id, title, demo } = project;
          const ready = demo !== undefined && demoFiles.includes(demo.file);
          const showDemo = ready || process.env.NODE_ENV === "development";

          return (
            <Ticket
              key={id}
              id={id}
              action={
                demo && showDemo
                  ? {
                      kind: demo.kind,
                      title,
                      onOpen: () => setOpen({ id, title, ready, ...demo }),
                    }
                  : undefined
              }
            >
              {project.image ? (
                <div className="relative mb-4 aspect-[3/2] w-full overflow-hidden rounded-md bg-muted">
                  <Image
                    src={project.image}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 34rem"
                    className="object-cover"
                  />
                </div>
              ) : null}

              <h2 className="text-sm font-medium">
                <FlapText>{title}</FlapText>
              </h2>
              <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                {project.summary}
              </p>

              {project.start ? (
                <TicketRoute
                  start={project.start}
                  end={project.end}
                  location={project.location}
                />
              ) : null}

              <div className="mt-4 flex flex-col gap-y-3">
                {project.tags.length > 0 ? (
                  <TicketField label={demo?.kind === "pdf" ? "Methods" : "Stack"}>
                    <span className="text-muted-foreground">
                      {project.tags.join(" · ")}
                    </span>
                  </TicketField>
                ) : null}

                {project.github ? (
                  <TicketField label="Links">
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      draggable={false}
                      className="rounded-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
                    >
                      GitHub
                    </a>
                  </TicketField>
                ) : null}
              </div>
            </Ticket>
          );
        })}
      </TicketDeck>

      {/*
        Outside the deck on purpose: React events bubble through the component
        tree, so a drag inside the overlay would otherwise reach the ticket.
      */}
      <GateScreen demo={open} onClose={close} />
    </>
  );
}
