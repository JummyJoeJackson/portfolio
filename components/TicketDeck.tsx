"use client";

import { MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";

import { FlipContext } from "@/components/FlapText";
import { cn } from "@/lib/utils";

/** Cards drawn behind the active one. Deeper ones stay mounted but invisible. */
const VISIBLE_BEHIND = 2;
/** Offset and shrink applied per card of depth, which is what gives the pile depth. */
const DEPTH_Y = 10;
const DEPTH_SCALE = 0.04;
/** Travel before a gesture counts as a drag rather than a click, as on the globe. */
const DRAG_SLOP = 5;
/*
  How far a card can be pulled, and how far it has to go to count, both scaled
  to the screen. Without constraints the drag is unbounded, and dragElastic
  does nothing at all, since elasticity only applies past a constraint.

  These are per breakpoint because a card is as wide as the text column: on a
  phone there is only about 24px of room beside it, so a desktop sized pull
  throws it a long way off screen. Scaling the distance down keeps the gesture
  in proportion, and scaling the threshold with it keeps the swipe from feeling
  longer on a small screen than a large one.
*/
type Screen = "mobile" | "tablet" | "desktop";

const DRAG_PRESETS: Record<Screen, { limit: number; advance: number }> = {
  mobile: { limit: 96, advance: 52 },
  tablet: { limit: 140, advance: 72 },
  desktop: { limit: 180, advance: 90 },
};

const TABLET_UP = "(min-width: 640px)";
const DESKTOP_UP = "(min-width: 1024px)";

function subscribeToScreen(onChange: () => void) {
  const lists = [window.matchMedia(TABLET_UP), window.matchMedia(DESKTOP_UP)];
  for (const list of lists) list.addEventListener("change", onChange);
  return () => {
    for (const list of lists) list.removeEventListener("change", onChange);
  };
}

function readScreen(): Screen {
  if (window.matchMedia(DESKTOP_UP).matches) return "desktop";
  if (window.matchMedia(TABLET_UP).matches) return "tablet";
  return "mobile";
}

/** Server has no width to read, so it assumes desktop and corrects on mount. */
const readScreenOnServer = (): Screen => "desktop";

const ADVANCE_VELOCITY = 500;

/*
  The shuffle runs in two halves. First the front card lifts clear of the pile
  and tilts, still on top of everything. Then the order changes underneath it
  and it settles back down into the last slot, straightening as it goes.

  It has to be two halves because the card has to be above the pile while it
  rises and below it while it drops, and z-index cannot be animated through.
  Swapping it at the turn is invisible, since the card is clear of the others
  at that moment.

  The incoming ticket starts flipping its name and dates at the turn. That
  outlasts the tuck, so it runs on its own timer and the next ticket can be
  dealt before it is done. FLIP_MS has to cover the stagger in FlapText plus the
  two halves of the turn in globals.css (220 + 120 + 140).
*/
const LIFT_MS = 160;
const TUCK_MS = 290;
const FLIP_MS = 490;
const LIFT_Y = 72;
const LIFT_TILT = 7; // degrees

type Shuffle = { position: number; dir: -1 | 1; phase: "lift" | "tuck" };

/*
  inert and pointer-events must not reach the server HTML: without JavaScript
  every card is on show, and shipping those would leave all but the first one
  unreadable and unfocusable, which is the opposite of the fallback. They are
  applied only once the client has taken over. Read through
  useSyncExternalStore rather than a setState in an effect, which the React
  Compiler rejects.
*/
const subscribeNever = () => () => {};

/*
  Without JavaScript the deck cannot deal cards, so it un-stacks itself back
  into the plain list the page would otherwise have rendered. Doing it from a
  noscript stylesheet rather than from React means the server can ship the
  stacked markup directly and there is no flash of a list collapsing into a
  deck on hydration.
*/
const NO_JS_FALLBACK = `<style>
[data-deck]{display:block!important;padding-bottom:0!important}
[data-deck]>*{transform:none!important;opacity:1!important;z-index:auto!important;margin-bottom:1.5rem}
[data-deck-controls]{display:none!important}
</style>`;

export function TicketDeck({
  label,
  names,
  initialIndex = 0,
  onIndexChange,
  children,
  className,
}: {
  /** Names the deck for screen readers, e.g. "Experience tickets". */
  label: string;
  /** One per ticket, in order, announced as each comes forward. */
  names: string[];
  initialIndex?: number;
  onIndexChange?: (index: number) => void;
  children: ReactNode;
  className?: string;
}) {
  const cards = Children.toArray(children);
  const total = cards.length;

  const [index, setIndex] = useState(initialIndex);
  const [shuffle, setShuffle] = useState<Shuffle | null>(null);
  const [flipping, setFlipping] = useState(false);
  const reduced = useReducedMotion();
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
  const drag = DRAG_PRESETS[
    useSyncExternalStore(subscribeToScreen, readScreen, readScreenOnServer)
  ];
  const dragged = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const flipTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const deckRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const id of pending) clearTimeout(id);
      clearTimeout(flipTimer.current);
    };
  }, []);

  const go = useCallback(
    (delta: 1 | -1, dir: -1 | 1) => {
      if (shuffle !== null || total < 2) return; // mid shuffle
      const next = (index + delta + total) % total;
      const advance = () => {
        // The outgoing card is about to go inert, which would drop focus back
        // to the top of the page if it was on something inside it.
        const deck = deckRef.current;
        if (deck?.contains(document.activeElement)) {
          deck.focus({ preventScroll: true });
        }
        setIndex(next);
        onIndexChange?.(next);
      };

      // Reduced motion cuts straight to the next card, no lift and no tilt.
      if (reduced) {
        advance();
        return;
      }

      const position = index;
      setShuffle({ position, dir, phase: "lift" });
      timers.current.push(
        setTimeout(() => {
          // Reorder underneath the raised card, then let it drop into the back.
          advance();
          setShuffle({ position, dir, phase: "tuck" });
          setFlipping(true);
          clearTimeout(flipTimer.current);
          flipTimer.current = setTimeout(() => setFlipping(false), FLIP_MS);
          timers.current.push(setTimeout(() => setShuffle(null), TUCK_MS));
        }, LIFT_MS),
      );
    },
    [index, onIndexChange, reduced, shuffle, total],
  );

  /*
    Listens on the window so the arrow keys work as soon as the page opens,
    without having to focus the deck first. Combinations are left alone, since
    Alt and Left is the browser's own back shortcut, and so is anything typed
    into a field or an open demo, where the arrows seek the video.
  */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if (event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if ((event.target as Element | null)?.closest?.("input, textarea, select")) return;
      if (document.querySelector("dialog[open]")) return;

      event.preventDefault();
      if (event.key === "ArrowRight") go(1, -1);
      else go(-1, 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [go]);

  /** A drag that ends over a link must not also follow it. */
  const swallowDragClick = useCallback((event: ReactMouseEvent) => {
    if (!dragged.current) return;
    event.preventDefault();
    event.stopPropagation();
  }, []);

  if (total === 0) return null;

  return (
    <MotionConfig reducedMotion="user">
      <noscript dangerouslySetInnerHTML={{ __html: NO_JS_FALLBACK }} />

      <section
        aria-roledescription="carousel"
        aria-label={label}
        className={cn("relative", className)}
      >
        {/*
          Every card occupies the same grid cell, so they stack and the deck
          takes the height of the tallest one on its own. No measuring, and no
          jump as shorter cards come forward.

          Every wrapper is a grid as well, which passes the stretched height
          on to the ticket inside it. Without that only the wrapper grew, and
          the tickets themselves were all different heights.

          The padding leaves room for the offset of the cards behind, which
          transforms do not reserve.
        */}
        <div
          ref={deckRef}
          data-deck
          tabIndex={-1}
          className="grid grid-cols-[minmax(0,1fr)] rounded-lg pb-6 outline-none focus-visible:outline-none [&>*]:col-start-1 [&>*]:row-start-1"
        >
          {cards.map((card, position) => {
            const depth = (position - index + total) % total;
            const isActive = depth === 0;
            const hidden = depth > VISIBLE_BEHIND;
            const lifting =
              shuffle?.position === position && shuffle.phase === "lift";

            return (
              <motion.div
                key={position}
                // Only the front card takes focus or the pointer. The rest are
                // inert, which drops them from the tab order and the
                // accessibility tree in one attribute.
                {...(mounted && !isActive ? { inert: true } : {})}
                // Above the whole pile while it rises, back in the normal
                // order once it starts dropping behind.
                style={{ zIndex: lifting ? total + 10 : total - depth }}
                // Render straight at these values, so the server ships the
                // deck already stacked instead of a list that snaps together
                // on hydration.
                initial={false}
                animate={
                  lifting
                    ? {
                        x: 0,
                        y: -LIFT_Y,
                        rotate: (shuffle?.dir ?? -1) * LIFT_TILT,
                        scale: 1.03,
                        opacity: 1,
                      }
                    : {
                        x: 0,
                        y: depth * DEPTH_Y,
                        rotate: 0,
                        scale: 1 - depth * DEPTH_SCALE,
                        opacity: hidden ? 0 : 1,
                      }
                }
                transition={
                  lifting
                    ? { duration: LIFT_MS / 1000, ease: "easeOut" }
                    : { type: "spring", stiffness: 340, damping: 32 }
                }
                drag={
                  isActive && shuffle === null && total > 1 ? "x" : false
                }
                dragConstraints={{ left: -drag.limit, right: drag.limit }}
                dragSnapToOrigin
                dragElastic={0.18}
                dragMomentum={false}
                onDragStart={() => {
                  dragged.current = false;
                }}
                onDrag={(_, info) => {
                  if (Math.abs(info.offset.x) > DRAG_SLOP) dragged.current = true;
                }}
                onDragEnd={(_, info) => {
                  const far = Math.abs(info.offset.x) > drag.advance;
                  const fast = Math.abs(info.velocity.x) > ADVANCE_VELOCITY;
                  // Reset so the next click on the newly-active card isn't swallowed.
                  dragged.current = false;
                  if (!far && !fast) return; // springs back on its own
                  // Left sends you forward, the way a discarded card reads.
                  if (info.offset.x < 0) go(1, -1);
                  else go(-1, 1);
                }}
                onClickCapture={swallowDragClick}
                className={cn(
                  "grid grid-cols-[minmax(0,1fr)]",
                  isActive && total > 1 && "cursor-grab active:cursor-grabbing",
                  mounted && !isActive && "pointer-events-none",
                )}
              >
                <FlipContext value={isActive && flipping}>
                  {card}
                </FlipContext>
              </motion.div>
            );
          })}
        </div>

        {total > 1 ? (
          <div
            data-deck-controls
            className="mt-2 flex items-center justify-between"
          >
            <button
              type="button"
              onClick={() => go(-1, 1)}
              className="board-label min-h-11 rounded-sm px-3 transition-colors hover:text-foreground"
            >
              Prev
            </button>

            <p aria-hidden className="board-label tabular-nums">
              {index + 1} / {total}
            </p>
            {/*
              Spoken position. Separate from the visible counter so the reading
              is a sentence rather than two numbers and a slash.
            */}
            <p aria-live="polite" className="sr-only">
              {`${names[index]}, ticket ${index + 1} of ${total}`}
            </p>

            <button
              type="button"
              onClick={() => go(1, -1)}
              className="board-label min-h-11 rounded-sm px-3 transition-colors hover:text-foreground"
            >
              Next
            </button>
          </div>
        ) : null}
      </section>
    </MotionConfig>
  );
}
