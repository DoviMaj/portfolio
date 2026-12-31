import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { describe, expect, it } from "vitest";
import { box } from "./shapes";

describe("box", () => {
  it.each([
    { corner: 0.3, segments: 4 },
    { corner: 0.05, segments: 2 },
  ])("has the shape of three's rounded box with corners of $corner", ({ corner, segments }) => {
    const ours = box(2, 3, 1.5, corner);
    const original = new RoundedBoxGeometry(2, 3, 1.5, segments, corner);
    for (const name of ["position", "normal"]) {
      const values = Array.from(ours.getAttribute(name).array);
      const expected = Array.from(original.getAttribute(name).array);
      expect(values).toHaveLength(expected.length);
      const largestGap = values.reduce(
        (largest, value, index) => Math.max(largest, Math.abs(value - (expected[index] ?? NaN))),
        0,
      );
      expect(largestGap).toBeLessThan(1e-5);
    }
  });
});
