import { useMemo, useSyncExternalStore } from "react";

/*
  Which places this visitor has opened, so their passport still has its stamps
  next time. Stays in their own browser and is never sent anywhere.
*/
const KEY = "passport-stamps";

const listeners = new Set<() => void>();
/** Used when storage is blocked, so stamps still last until the page closes. */
let fallback = "";

function read(): string {
  try {
    return window.localStorage.getItem(KEY) ?? fallback;
  } catch {
    return fallback;
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

const parse = (value: string) => new Set(value.split(",").filter(Boolean));

export function markVisited(id: string) {
  const visited = parse(read());
  if (visited.has(id)) return;
  fallback = [...visited, id].join(",");
  try {
    window.localStorage.setItem(KEY, fallback);
  } catch {
    // Storage is blocked or full. The fallback above covers this visit.
  }
  for (const notify of listeners) notify();
}

export function useVisited(): ReadonlySet<string> {
  const value = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => parse(value), [value]);
}
