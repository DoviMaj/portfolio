import { describe, expect, it } from "vitest";
import { CONTACT_STOP } from "./content/projects";
import { MOUSE_PLAN, scrollTopOf, stopAtScroll, TOUCH_PLAN } from "./scrollPlan";

const SCREEN = 844;

describe.each([
  ["mouse", MOUSE_PLAN],
  ["touch", TOUCH_PLAN],
])("scrolling with %s", (_, plan) => {
  it("comes back to the same stop from the place of every stop", () => {
    for (let stop = 0; stop <= CONTACT_STOP; stop++) {
      expect(stopAtScroll(scrollTopOf(stop, SCREEN, plan), SCREEN, plan)).toBeCloseTo(stop, 2);
    }
  });

  it("starts to walk at once from the first stop", () => {
    expect(stopAtScroll(40, SCREEN, plan)).toBeGreaterThan(0);
  });

  it("rests at a building before it walks on", () => {
    const atFirstBuilding = scrollTopOf(1, SCREEN, plan);
    expect(stopAtScroll(atFirstBuilding + SCREEN * plan.rest * 0.9, SCREEN, plan)).toBe(1);
    expect(stopAtScroll(atFirstBuilding + SCREEN * (plan.rest + 0.2), SCREEN, plan)).toBeGreaterThan(1);
  });

  it("never walks back while the page scrolls down", () => {
    let previous = 0;
    for (let scrollTop = 0; scrollTop <= scrollTopOf(CONTACT_STOP, SCREEN, plan); scrollTop += 10) {
      const stop = stopAtScroll(scrollTop, SCREEN, plan);
      expect(stop).toBeGreaterThanOrEqual(previous - 0.002);
      previous = stop;
    }
  });

  it("stays at the last stop when the page bounces past its end", () => {
    expect(stopAtScroll(scrollTopOf(CONTACT_STOP, SCREEN, plan) + 300, SCREEN, plan)).toBe(CONTACT_STOP);
  });
});
