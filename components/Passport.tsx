"use client";

import { useRef } from "react";
import { X } from "lucide-react";

import { PassportStamp } from "@/components/PassportStamp";
import { places } from "@/data/places";
import { site } from "@/data/site";
import { useVisited } from "@/lib/visited";
import { cn } from "@/lib/utils";

/** Nobody stamps a passport straight. Repeats down the pages. */
const TILTS = [-5, 3, -2, 4, -3, 2, -4, 5, -1];

/** The machine readable strip along the bottom of a real one. Decorative. */
const MRZ = site.name.toUpperCase().split(" ").reverse().join("<<").padEnd(44, "<");

/**
 * Text control under the globe that opens a passport with a page slot for every
 * place. Ones the visitor has opened carry a stamp, the rest are greyed out.
 *
 * It is also the route that keeps every place reachable when the pins are not:
 * browsers without CSS anchor positioning, screen readers, and anyone who would
 * rather not chase a moving dot. So the greyed out ones are still buttons.
 *
 * A native modal dialog, for the focus trap, Esc and the inert page behind it.
 */
export function Passport({
  onSelect,
  onOpen,
  className,
}: {
  onSelect: (id: string) => void;
  onOpen: () => void;
  className?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const visited = useVisited();
  const count = places.filter(({ id }) => visited.has(id)).length;

  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          onOpen();
          dialogRef.current?.showModal();
        }}
        className={cn(
          "board-label absolute bottom-1 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-sm px-3 py-2 transition-colors hover:text-foreground",
          className,
        )}
      >
        Passport
        <span aria-hidden className="ml-2 tabular-nums">
          {count}/{places.length}
        </span>
        <span className="sr-only">
          , {count} of {places.length} places stamped
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Passport"
        // The press has to start on the backdrop too, not just end there.
        onPointerDown={(event) => {
          pressedOutside.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (pressedOutside.current && event.target === event.currentTarget) close();
        }}
        className="place-card-enter m-auto max-h-[calc(100dvh-1rem)] w-[min(36rem,calc(100vw-2rem))] max-w-none overflow-y-auto rounded-xl bg-card text-left text-foreground backdrop:bg-black/60"
      >
        <div className="flex items-center justify-between gap-4 bg-stamp px-5 py-4 text-background">
          <div>
            <h2 className="board-sign text-base font-medium">Passport</h2>
            <p className="mt-0.5 text-xs text-background/80">
              {count === places.length
                ? "Every page stamped"
                : `${count} of ${places.length} stamped. Pick a place to stamp it.`}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close passport"
            className="-m-2 shrink-0 rounded-sm p-3 text-background/80 transition-colors hover:text-background"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <ul className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:gap-4 sm:p-5">
          {places.map((place, index) => {
            const stamped = visited.has(place.id);
            const [city, country] = place.name.split(", ");

            return (
              <li key={place.id}>
                <button
                  type="button"
                  onClick={() => {
                    // Closing first hands focus back to the control under the
                    // globe, which is where it should return to after the card.
                    close();
                    onSelect(place.id);
                  }}
                  className={cn(
                    "group/slot grid h-24 w-full place-items-center rounded-lg text-sm transition-colors",
                    !stamped &&
                      "border border-dashed border-border bg-muted/50 text-muted-foreground hover:border-ring hover:text-foreground",
                  )}
                >
                  {stamped ? (
                    <PassportStamp
                      place={place}
                      className="h-full transition-colors group-hover/slot:bg-stamp/5"
                      style={{ rotate: `${TILTS[index % TILTS.length]}deg` }}
                    />
                  ) : (
                    <span className="px-2 uppercase">
                      <span className="block text-[0.625rem] leading-4 tracking-[0.18em]">
                        {country}
                      </span>
                      <span className="block tracking-wider">{city}</span>
                      <span className="sr-only">, not stamped yet</span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <p
          aria-hidden
          className="overflow-hidden whitespace-nowrap border-t border-border bg-muted px-5 py-3 font-mono text-xs tracking-[0.2em] text-muted-foreground"
        >
          {MRZ}
        </p>
      </dialog>
    </>
  );
}
