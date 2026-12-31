import { useSyncExternalStore } from "react";

const TOUCH = "(pointer: coarse)";

function subscribe(onChange: () => void) {
  const touch = matchMedia(TOUCH);
  touch.addEventListener("change", onChange);
  return () => touch.removeEventListener("change", onChange);
}

/** False in the page written at build time, which can't know yet. */
export default function useIsTouch() {
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(TOUCH).matches,
    () => false,
  );
}
