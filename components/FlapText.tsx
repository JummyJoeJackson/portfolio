"use client";

import { Fragment, createContext, useContext, type CSSProperties } from "react";

/** True on the ticket that has just come forward, while its letters turn over. */
export const FlipContext = createContext(false);

/*
  Longest a flap waits before turning. The turn itself is in globals.css, and
  FLIP_MS in TicketDeck has to cover both.
*/
const STAGGER_MS = 220;

type Flap = { char: string; from: string; delay: number };

/** The character a flap shows before it turns. Fixed, so renders always agree. */
function startingChar(char: string, index: number): string {
  if (/\d/.test(char)) return String((Number(char) + 3 + index) % 10);
  if (!/[a-z]/i.test(char)) return char;
  const letter = String.fromCharCode(
    97 + ((char.toLowerCase().charCodeAt(0) - 97 + 7 + index * 5) % 26),
  );
  return char === char.toUpperCase() ? letter.toUpperCase() : letter;
}

/*
  How long a flap waits, from 0 to 1. Mostly scattered, with a slight lean to
  the left. Going strictly left to right reads as a shine passing over the text
  rather than letters turning.
*/
function flapDelay(index: number, last: number): number {
  const scatter = ((index * 7 + 3) % 11) / 10;
  return 0.7 * scatter + 0.3 * (index / last);
}

/*
  Grouped into chunks that end where the plain text could wrap, after a space
  or a hyphen. Loose inline-block letters would let a line break mid word.
*/
function toFlaps(text: string): Flap[][] {
  const last = Math.max(1, text.length - 1);
  let index = 0;
  return text.split(/(?<=[\s-])/).map((chunk) =>
    [...chunk].map((char) => {
      const flap = {
        char,
        from: startingChar(char, index),
        delay: Math.round(flapDelay(index, last) * STAGGER_MS),
      };
      index += 1;
      return flap;
    }),
  );
}

/**
 * Text that flips like a departures board when its ticket comes forward.
 *
 * Plain text the rest of the time, so it can be selected, searched and read
 * without JavaScript.
 */
export function FlapText({ children }: { children: string }) {
  const flipping = useContext(FlipContext);

  if (!flipping) return <span className="flap-text">{children}</span>;

  return (
    <span className="flap-text">
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {toFlaps(children).map((chunk, chunkIndex) => (
          <Fragment key={chunkIndex}>
            <span className="inline-block whitespace-nowrap">
              {chunk
                .filter(({ char }) => char !== " ")
                .map(({ char, from, delay }, index) => (
                  <span
                    key={index}
                    data-from={from}
                    className="flap"
                    style={{ "--flap-delay": `${delay}ms` } as CSSProperties}
                  >
                    <span>{char}</span>
                  </span>
                ))}
            </span>
            {chunk.at(-1)?.char === " " ? " " : null}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
