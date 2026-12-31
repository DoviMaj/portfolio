import { describe, expect, it, vi } from "vitest";
import { createHallGestures } from "./hallGestures";
import type { Island } from "./scene/island";

// The gestures look at the elements under the finger. These tests have none.
vi.stubGlobal("Element", Object);

function setUp(position: number) {
  const nudgeHall = vi.fn();
  const leave = vi.fn();
  const island = { hallPosition: () => position, nudgeHall } as unknown as Island;
  const gestures = createHallGestures(() => island, leave);
  const swipe = (distances: number[]) => {
    let y = 600;
    const touches = () => [{ clientX: 200, clientY: y }];
    gestures.onTouchStart({ touches: touches() } as unknown as TouchEvent);
    for (const distance of distances) {
      y -= distance;
      gestures.onTouchMove({ touches: touches(), target: null, currentTarget: null } as unknown as TouchEvent);
    }
  };
  return { swipe, nudgeHall, leave };
}

describe("swiping inside a building", () => {
  it("walks along the halls", () => {
    const { swipe, nudgeHall, leave } = setUp(1);
    swipe([33, 33]);
    expect(nudgeHall.mock.calls).toEqual([[expect.closeTo(0.1)], [expect.closeTo(0.1)]]);
    expect(leave).not.toHaveBeenCalled();
  });

  it("walks out past the last hall, once", () => {
    const { swipe, nudgeHall, leave } = setUp(2);
    swipe([20, 20, 20, 20]);
    expect(leave).toHaveBeenCalledTimes(1);
    expect(nudgeHall).not.toHaveBeenCalled();
  });

  it("walks out backwards from the first hall", () => {
    const { swipe, leave } = setUp(0);
    swipe([-30, -30]);
    expect(leave).toHaveBeenCalledTimes(1);
  });

  it("stays inside after a small swipe at the end", () => {
    const { swipe, leave } = setUp(2);
    swipe([20]);
    expect(leave).not.toHaveBeenCalled();
  });

  it("doesn't leave with the same swipe that reached the last hall", () => {
    let position = 1.9;
    const leave = vi.fn();
    const island = {
      hallPosition: () => position,
      nudgeHall: (distance: number) => (position = Math.min(2, position + distance)),
    } as unknown as Island;
    const gestures = createHallGestures(() => island, leave);
    let y = 600;
    const event = () => {
      const touches = [{ clientX: 0, clientY: y }];
      return { touches, target: null, currentTarget: null } as unknown as TouchEvent;
    };
    gestures.onTouchStart(event());
    for (let i = 0; i < 10; i++) {
      y -= 40;
      gestures.onTouchMove(event());
    }
    expect(position).toBe(2);
    expect(leave).not.toHaveBeenCalled();
  });
});
