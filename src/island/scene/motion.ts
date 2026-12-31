import { MathUtils } from "three";

export const { clamp, lerp, damp, smoothstep } = MathUtils;

/** Slow at both ends, for a share from 0 to 1. */
export function ease(share: number) {
  return smoothstep(share, 0, 1);
}

/** Grows past its full size and settles, for a share from 0 to 1. */
export function popUp(share: number) {
  // A scale of exactly 0 can't be inverted, which three.js needs for normals.
  if (share <= 0) return 0.0001;
  if (share >= 1) return 1;
  return 1 + 2.4 * (share - 1) ** 3 + 1.4 * (share - 1) ** 2;
}

/** The signed way from one angle to another, the short way round. */
export function angleBetween(from: number, to: number) {
  const fullTurn = Math.PI * 2;
  return MathUtils.euclideanModulo(to - from + Math.PI, fullTurn) - Math.PI;
}

/** The same numbers on every visit, so the island always looks the same. */
export function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** An item that is known to be there. */
export function itemAt<Item>(items: readonly Item[], index: number): Item {
  const item = items[index];
  if (item === undefined) throw new RangeError(`No item ${index} in a list of ${items.length}`);
  return item;
}
