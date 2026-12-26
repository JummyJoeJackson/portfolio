import type { CSSProperties } from "react";
import { Plane } from "lucide-react";

import type { Place } from "@/data/places";
import { cn } from "@/lib/utils";

/** Splits "Tokyo, Japan" across the stamp, the way a real one is laid out. */
export function PassportStamp({
  place,
  className,
  style,
}: {
  place: Place;
  className?: string;
  style?: CSSProperties;
}) {
  const [city, country] = place.name.split(", ");

  return (
    <span
      style={style}
      className={cn(
        "block w-full rounded-lg border-2 border-stamp p-0.5 text-center text-stamp",
        className,
      )}
    >
      <span className="flex h-full flex-col justify-center rounded-md border border-stamp px-1.5 py-2">
        <span className="flex items-center justify-center gap-1.5 text-[0.625rem] uppercase leading-4 tracking-[0.18em]">
          {country}
          <Plane aria-hidden className="size-3" />
        </span>
        <span className="block text-[1.15em] font-semibold uppercase leading-tight tracking-wider">
          {city}
        </span>
        <span className="mt-1 block border-t border-stamp/40 pt-1 text-[0.625rem] uppercase leading-4 tracking-wider tabular-nums">
          {place.date}
        </span>
      </span>
    </span>
  );
}
