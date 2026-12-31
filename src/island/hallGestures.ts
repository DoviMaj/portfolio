import type { Island } from "./scene/island";

const LAST_HALL = 2;
const WHEEL_PER_HALL = 760;
const SWIPE_PER_HALL = 330;
const LONGEST_NUDGE = 0.3;
/** How much further than the last hall it takes to walk out of the building. */
const WALKS_OUT_AFTER = 0.14;
const NEW_GESTURE_AFTER_MS = 220;
/** Firefox counts a wheel in lines. */
const WHEEL_MODE_LINES = 1;
const WHEEL_LINE_HEIGHT = 32;
const SHORTEST_SWIPE = 4;
const AT_END = 0.001;

function canScrollItself(target: EventTarget | null, end: EventTarget | null, deltaX: number, deltaY: number) {
  if (Math.abs(deltaX) > Math.abs(deltaY)) return false;
  let element = target instanceof Element ? target : null;
  while (element && element !== end) {
    const hasMore = element.scrollHeight > element.clientHeight + 4;
    if (hasMore && getComputedStyle(element).overflowY === "auto") {
      const hasMoreBelow = element.scrollTop + element.clientHeight < element.scrollHeight - 2;
      if (deltaY > 0 ? hasMoreBelow : element.scrollTop > 2) return true;
    }
    element = element.parentElement;
  }
  return false;
}

/**
 * Inside a building, scrolling and swiping walk him along the halls, and out of the building at either end. A panel with
 * more text than fits scrolls first.
 */
export function createHallGestures(getIsland: () => Island | null, leave: () => void) {
  /** How far he has walked out so far. Null while there is still a hall in that direction. */
  let walkedOut: number | null = null;
  /** The rest of the gesture that took him outside does nothing. */
  let hasLeft = false;
  let isPanelScrolling = false;
  let lastWheelAt = -Infinity;
  let touch: { x: number; y: number; hasMoved: boolean } | null = null;

  function walk(distance: number, isNewGesture: boolean) {
    const island = getIsland();
    if (!island || !distance) return;
    if (isNewGesture) {
      hasLeft = false;
      const position = island.hallPosition();
      const isAtEnd = distance > 0 ? position >= LAST_HALL - AT_END : position <= AT_END;
      walkedOut = isAtEnd ? 0 : null;
    }
    if (hasLeft) return;
    if (walkedOut === null) {
      island.nudgeHall(Math.max(-LONGEST_NUDGE, Math.min(LONGEST_NUDGE, distance)));
      return;
    }
    walkedOut += distance;
    if (Math.abs(walkedOut) <= WALKS_OUT_AFTER) return;
    hasLeft = true;
    leave();
  }

  const longer = (deltaX: number, deltaY: number) => (Math.abs(deltaY) > Math.abs(deltaX) ? deltaY : deltaX);

  return {
    onWheel(event: WheelEvent) {
      const unit = event.deltaMode === WHEEL_MODE_LINES ? WHEEL_LINE_HEIGHT : 1;
      const deltaX = event.deltaX * unit;
      const deltaY = event.deltaY * unit;
      const isNewGesture = event.timeStamp - lastWheelAt > NEW_GESTURE_AFTER_MS;
      lastWheelAt = event.timeStamp;
      if (isNewGesture) isPanelScrolling = false;
      if (canScrollItself(event.target, event.currentTarget, deltaX, deltaY)) isPanelScrolling = true;
      if (!isPanelScrolling) walk(longer(deltaX, deltaY) / WHEEL_PER_HALL, isNewGesture);
    },

    onTouchStart(event: TouchEvent) {
      const finger = event.touches[0];
      touch = finger ? { x: finger.clientX, y: finger.clientY, hasMoved: false } : null;
    },

    /** Needs a listener that isn't passive. */
    onTouchMove(event: TouchEvent) {
      const finger = event.touches[0];
      // Two fingers zoom.
      if (!touch || !finger || event.touches.length > 1) return;
      const deltaX = touch.x - finger.clientX;
      const deltaY = touch.y - finger.clientY;
      const isNewGesture = !touch.hasMoved;
      if (isNewGesture) isPanelScrolling = canScrollItself(event.target, event.currentTarget, deltaX, deltaY);
      // Safari on the iPhone would drag the whole page along, and it decides on the very first move.
      if (!isPanelScrolling && event.cancelable) event.preventDefault();
      if (Math.abs(deltaX) + Math.abs(deltaY) < SHORTEST_SWIPE) return;
      touch = { x: finger.clientX, y: finger.clientY, hasMoved: true };
      if (!isPanelScrolling) walk(longer(deltaX, deltaY) / SWIPE_PER_HALL, isNewGesture);
    },
  };
}
