"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

import { flightCode } from "@/components/Ticket";

type Status = "Boarding" | "Now showing" | "Delayed";

export type Demo = {
  id: string;
  title: string;
  kind: "video" | "pdf";
  file: string;
  /** False when the file is not in public/demos yet. Only seen in development. */
  ready: boolean;
};

const src = (demo: Demo) => `/demos/${demo.file}`;

/** Mounted only while the screen is open, so nothing is fetched before that. */
function DemoMedia({
  demo,
  onStatus,
}: {
  demo: Demo;
  onStatus: (status: Status) => void;
}) {
  if (demo.kind === "video") {
    return (
      <video
        src={src(demo)}
        aria-label={`${demo.title} demo, no sound`}
        controls
        autoPlay
        playsInline
        onLoadedData={() => onStatus("Now showing")}
        onError={() => onStatus("Delayed")}
        className="block aspect-video max-h-[70dvh] w-full bg-black"
      />
    );
  }

  // Most phone browsers cannot draw a PDF inside a page, and show a blank box.
  if (navigator.pdfViewerEnabled === false) {
    return (
      <div className="grid place-items-center px-6 py-16 text-center">
        <a
          href={src(demo)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md border border-foreground px-4 py-3 text-sm font-medium"
        >
          Open the report
        </a>
      </div>
    );
  }

  return (
    <iframe
      src={src(demo)}
      title={demo.title}
      onLoad={() => onStatus("Now showing")}
      className="block h-[70dvh] w-full bg-muted"
    />
  );
}

/**
 * Demo overlay, styled like the screen at a departure gate.
 *
 * A native modal dialog, which brings the focus trap, Esc, focus returning to
 * the button afterwards and an inert page behind it without extra code.
 */
export function GateScreen({
  demo,
  onClose,
}: {
  demo: Demo | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pressedOutside = useRef(false);
  const [mediaStatus, setMediaStatus] = useState<Status>("Boarding");
  const status = demo && !demo.ready ? "Delayed" : mediaStatus;

  useEffect(() => {
    if (demo && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [demo]);

  /*
    A click inside the PDF moves focus into the browser's own viewer, which
    then swallows Esc. Pull focus back after a click so Esc still closes, but
    leave it alone when Tab put it there, so keyboard users can scroll the PDF.
  */
  useEffect(() => {
    if (demo?.kind !== "pdf") return;
    let tabbed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      tabbed = event.key === "Tab";
    };
    const onPointerMove = () => {
      tabbed = false;
    };
    const onBlur = () => {
      timer = setTimeout(() => {
        if (!tabbed && document.activeElement?.tagName === "IFRAME") {
          closeRef.current?.focus({ preventScroll: true });
        }
      }, 0);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("blur", onBlur);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onBlur);
    };
  }, [demo]);

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      aria-label={demo?.title}
      onClose={() => {
        setMediaStatus("Boarding");
        onClose();
      }}
      /*
        The dialog has no padding, so a click that lands on it directly is on
        the backdrop. The press has to start there too, or letting go of the
        video scrubber outside the box would close it.
      */
      onPointerDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === event.currentTarget) close();
      }}
      className="place-card-enter m-auto max-h-[calc(100dvh-1rem)] w-[min(60rem,calc(100vw-2rem))] max-w-none overflow-y-auto rounded-lg bg-card text-foreground backdrop:bg-black/60"
    >
      {demo ? (
        <>
          <div className="flex items-start justify-between gap-4 bg-foreground px-4 py-4 text-background md:px-6 md:py-5">
            <div className="grid min-w-0 flex-1 grid-cols-[auto_1fr] gap-x-6 gap-y-3 md:grid-cols-[auto_1fr_auto] md:gap-x-10">
              <div>
                <p className="board-label text-background/60">Flight</p>
                <p className="mt-1 whitespace-nowrap text-lg font-medium tabular-nums tracking-wider md:text-2xl">
                  {flightCode(demo.id)}
                </p>
              </div>
              <div className="min-w-0 max-md:order-last max-md:col-span-2">
                <p className="board-label text-background/60">Destination</p>
                <h2 className="mt-1 text-base font-medium leading-snug md:text-2xl">
                  {demo.title}
                </h2>
              </div>
              <div className="md:w-32">
                <p className="board-label text-background/60">Status</p>
                <p
                  role="status"
                  className="mt-1 whitespace-nowrap text-lg font-medium text-amber-300 md:text-xl"
                >
                  {status}
                </p>
              </div>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close demo"
              className="-m-2 shrink-0 rounded-sm p-3 text-background/70 transition-colors hover:text-background"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>

          {demo.ready ? (
            <DemoMedia key={demo.id} demo={demo} onStatus={setMediaStatus} />
          ) : (
            <p className="px-6 py-16 text-center text-sm text-muted-foreground">
              Add public/demos/{demo.file} to show this demo. Until then the
              button is left off the live site.
            </p>
          )}

          <div className="flex items-center justify-between gap-4 px-4 py-2 text-xs text-muted-foreground md:px-6">
            <span>
              {demo.ready && status === "Delayed"
                ? "This demo could not be loaded."
                : "Esc or tap outside to close"}
            </span>
            {demo.ready && demo.kind === "pdf" ? (
              <a
                href={src(demo)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm py-1 underline underline-offset-4 hover:text-foreground"
              >
                Open PDF in a new tab
              </a>
            ) : null}
          </div>
        </>
      ) : null}
    </dialog>
  );
}
