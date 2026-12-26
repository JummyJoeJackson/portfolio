import type { ReactNode } from "react";
import { FileText, Plane, Play } from "lucide-react";

import { FlapText } from "@/components/FlapText";
import { cn } from "@/lib/utils";

/*
  Boarding pass chrome shared by both subpages.

  The body and the stub are two separate pieces that meet at the perforation,
  so the stub can lift without being clipped by the card. Each piece clips its
  own half of the notches, which are background filled circles centred on the
  seam. They carry an outline because --card and --background differ by about
  a percent of lightness, so an unoutlined punch is invisible.

  No shadow, since section 8 reserves the one soft shadow on the site for the
  place card.
*/
const NOTCH = "absolute size-4 rounded-full border border-border bg-background";

/*
  Minimum size for a ticket, so one is the same object on Arrivals and
  Departures. Two values because the stub sits below the body under md, which
  makes a narrow ticket a good deal taller.

  It is a floor. An entry that outgrows it makes its whole deck taller, since
  the deck gives every ticket the height of the tallest, and the two pages stop
  matching each other. Raise these if that happens.
*/
const MIN_TICKET_HEIGHT = "min-h-[30rem] md:min-h-[21rem]";

/**
 * Stable pseudo-random seed from an entry id, so SSR and the client agree.
 *
 * FNV-1a with a murmur3 finalizer. The finalizer is the point: ids usually
 * differ by one character, and a plain rolling hash would turn that into
 * flight numbers that count up, which gives the game away.
 */
function seedFrom(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 2246822507);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 3266489909);
  return (hash ^= hash >>> 16) >>> 0;
}

/** Decorative flight number, derived from the id so it never changes. */
export function flightCode(id: string): string {
  return `DG ${(seedFrom(id) % 900) + 100}`;
}

function barcodeBars(id: string, count: number): number[] {
  let state = seedFrom(id) || 1;
  const bars: number[] = [];
  for (let i = 0; i < count; i += 1) {
    state = (state * 1103515245 + 12345) >>> 0;
    bars.push(((state >>> 16) % 3) + 1);
  }
  return bars;
}

function Barcode({ id, className }: { id: string; className?: string }) {
  return (
    <span aria-hidden className={cn("flex items-stretch gap-px", className)}>
      {barcodeBars(id, 24).map((width, index) => (
        <span
          key={index}
          style={{ width: `${width}px` }}
          className="bg-foreground/75"
        />
      ))}
    </span>
  );
}

/** A labelled value, the micro caps label being the strongest ticket cue. */
export function TicketField({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="board-label">
        {label}
      </p>
      <div className="mt-0.5 text-sm">{children}</div>
    </div>
  );
}

/**
 * The FROM, TO and LOCATION row.
 *
 * The date columns are a fixed width and Location always drops to its own row
 * on small screens, so the values sit in the same place on every ticket. Left
 * to wrap on its own, it moved with the length of each date.
 *
 * Something that started and finished in one month has no `end`, and shows a
 * single date.
 */
export function TicketRoute({
  start,
  end,
  location,
}: {
  start: string;
  end?: string;
  location?: string;
}) {
  return (
    <div className="mt-4 flex flex-col gap-x-6 gap-y-3 md:flex-row">
      <div className="flex items-end gap-3">
        <TicketField label={end ? "From" : "Date"} className="w-[4.5rem] shrink-0">
          <span className="whitespace-nowrap tabular-nums">
            <FlapText>{start}</FlapText>
          </span>
        </TicketField>
        {end ? (
          <>
            <Plane
              aria-hidden
              className="mb-1 size-3.5 shrink-0 text-muted-foreground"
            />
            <TicketField label="To" className="w-[4.5rem] shrink-0">
              <span className="whitespace-nowrap tabular-nums">
                <FlapText>{end}</FlapText>
              </span>
            </TicketField>
          </>
        ) : null}
      </div>

      {location ? <TicketField label="Location">{location}</TicketField> : null}
    </div>
  );
}

export type TicketAction = {
  kind: "video" | "pdf";
  /** Names the project for screen readers, after the visible label. */
  title: string;
  onOpen: () => void;
};

export function Ticket({
  id,
  children,
  action,
}: {
  /** Entry id, used for the decorative code and barcode. */
  id: string;
  children: ReactNode;
  /** Puts a demo button on the stub, and lets the stub lift. */
  action?: TicketAction;
}) {
  const Icon = action?.kind === "pdf" ? FileText : Play;

  return (
    <div className={cn("flex flex-col md:flex-row", MIN_TICKET_HEIGHT)}>
      {/*
        Top aligned, so the padding above the heading is identical on every
        ticket however much text follows it.
      */}
      <div className="relative min-w-0 flex-1 overflow-hidden rounded-t-lg border border-b-0 border-border bg-card p-4 md:rounded-l-lg md:rounded-tr-none md:border-b md:border-r-0 md:p-5">
        <span
          aria-hidden
          className={cn(NOTCH, "-bottom-2 -left-2 md:-right-2 md:-top-2 md:bottom-auto md:left-auto")}
        />
        <span aria-hidden className={cn(NOTCH, "-bottom-2 -right-2")} />
        {children}
      </div>

      {/*
        The slot is the hover target and never moves; only the paper inside it
        does. Otherwise the stub could lift out from under the cursor and
        flicker.
      */}
      <div className={cn("shrink-0 md:w-36", action && "ticket-stub-slot group/stub")}>
        <div className="ticket-stub relative flex h-full items-center justify-between gap-3 overflow-hidden rounded-b-lg border border-border bg-card px-4 py-3 [border-top-style:dashed] md:flex-col md:items-stretch md:justify-center md:rounded-bl-none md:rounded-r-lg md:py-5 md:[border-left-style:dashed] md:[border-top-style:solid]">
          <span aria-hidden className={cn(NOTCH, "-left-2 -top-2")} />
          <span
            aria-hidden
            className={cn(NOTCH, "-right-2 -top-2 md:-bottom-2 md:-left-2 md:right-auto md:top-auto")}
          />

          {/* Decorative and fabricated, so kept from assistive technology. */}
          <div aria-hidden>
            <p className="board-label">Flight</p>
            <p className="mt-0.5 text-sm tabular-nums tracking-wider">
              {flightCode(id)}
            </p>
          </div>

          <Barcode id={id} className={cn("h-6 md:h-8", action && "max-md:hidden")} />

          {action ? (
            /* The ::after makes the whole stub clickable, not just the button. */
            <button
              type="button"
              onClick={action.onOpen}
              className="flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-border px-3 text-xs font-medium transition-colors after:absolute after:inset-0 group-hover/stub:border-foreground group-hover/stub:bg-foreground group-hover/stub:text-background md:px-2"
            >
              <Icon aria-hidden className="size-3 shrink-0" />
              {action.kind === "pdf" ? "Read report" : "Watch demo"}
              <span className="sr-only">: {action.title}</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
