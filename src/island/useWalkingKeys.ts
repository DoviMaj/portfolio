import { useEffect, useEffectEvent } from "react";
import type { Direction } from "./scene/events";

const KEYS: Partial<Record<string, Direction>> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  a: "left",
  d: "right",
  w: "up",
  s: "down",
};
const DIRECTIONS: readonly Direction[] = ["left", "right", "up", "down"];

interface WalkingKeys {
  hold: (direction: Direction, isHeld: boolean) => void;
  onEscape: () => void;
}

/** Walks with the arrow keys and WASD, wherever the focus is. */
export default function useWalkingKeys({ hold, onEscape }: WalkingKeys) {
  const pressKey = useEffectEvent((event: KeyboardEvent, isHeld: boolean) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Escape") {
      if (isHeld) onEscape();
      return;
    }
    // With Shift or Caps Lock, "w" is "W".
    const direction = KEYS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (!direction) return;
    event.preventDefault();
    hold(direction, isHeld);
  });

  // Another window gets the keyup of a key that is still held.
  const releaseKeys = useEffectEvent(() => {
    for (const direction of DIRECTIONS) hold(direction, false);
  });

  useEffect(() => {
    const listeners = new AbortController();
    const { signal } = listeners;
    window.addEventListener("keydown", (event) => pressKey(event, true), { signal });
    window.addEventListener("keyup", (event) => pressKey(event, false), { signal });
    window.addEventListener("blur", () => releaseKeys(), { signal });
    return () => listeners.abort();
  }, []);
}
