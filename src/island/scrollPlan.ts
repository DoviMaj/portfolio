import { CONTACT_STOP } from "./content/projects";

/** How the length of the page is shared out, in screens of scrolling per stop. */
export interface ScrollPlan {
  /** From one stop to the next. */
  perStop: number;
  /** The part of that where he stands still, so that a stop can be read. */
  rest: number;
}

export const MOUSE_PLAN: ScrollPlan = { perStop: 2.4, rest: 0.6 };
/** A thumb moves the page less far than a wheel. */
export const TOUCH_PLAN: ScrollPlan = { perStop: 1.4, rest: 0.35 };

const ROUNDING = 0.0005;

export function scrollTopOf(stop: number, screenHeight: number, { perStop }: ScrollPlan) {
  return Math.round(stop * screenHeight * perStop);
}

/** 2.5 is halfway between stop 2 and stop 3. */
export function stopAtScroll(scrollTop: number, screenHeight: number, { perStop, rest }: ScrollPlan) {
  const place = scrollTop / (screenHeight * perStop);
  const stop = Math.floor(place + ROUNDING);
  if (stop >= CONTACT_STOP) return CONTACT_STOP;
  const scrolledOn = Math.max(0, place - stop) * perStop;
  // The first stop has nothing to read, so he starts to walk at once.
  if (stop === 0) return scrolledOn / perStop;
  return stop + Math.max(0, scrolledOn - rest) / (perStop - rest);
}
