import { clamp, itemAt, lerp, smoothstep } from "./motion";
import type { FlatPoint } from "./shapes";

// The plan of the island, seen from above. x runs along the path from left to right, z towards the visitor.

const STOP_DISTANCE = 11.5;
export const CONTACT_X = 107;
export const LAST_STOP = 7;
export const STOP_XS = [0, 1, 2, 3, 4, 5, 6].map((stop) => stop * STOP_DISTANCE).concat(CONTACT_X);

export const MAIN_ISLAND = { west: -11, east: 78, back: 19, front: 13, roundEnds: 0.2 };
export const CONTACT_ISLAND = { west: CONTACT_X - 8.2, east: CONTACT_X + 8.2, back: 8, front: 6, roundEnds: 1 };
export const EAST_END = CONTACT_X + 8;
export const RIVER = { west: 80.9, east: 95.9, middle: 88.4 };
export const BOAT_PIER = { west: RIVER.west + 2.1, east: RIVER.east - 2.1 };
export const PIER_LENGTH = 4.4;

/** Something round on the ground that he walks around. */
export interface Obstacle {
  x: number;
  z: number;
  radius: number;
}

/** How far from the visitor the path runs at a place along it. */
export function pathZ(x: number) {
  const onMainIsland = 0.6 + Math.sin(((x - 3) * Math.PI * 2) / 66) * 4.1;
  const onContactIsland = 0.6 + (x > 99.5 ? Math.sin((x - 99.5) * 0.42) * smoothstep(x, 99.5, 102.5) : 0);
  return lerp(onMainIsland, onContactIsland, smoothstep(x, 64, 76));
}

/** 2.5 is halfway between stop 2 and stop 3. */
export function stopAtX(x: number) {
  for (let stop = 0; stop < LAST_STOP; stop++) {
    const from = itemAt(STOP_XS, stop);
    const to = itemAt(STOP_XS, stop + 1);
    if (x < to) return stop + (x - from) / (to - from);
  }
  return LAST_STOP;
}

export function nearestStop(x: number) {
  return clamp(Math.round(stopAtX(x)), 0, LAST_STOP);
}

export function xOfStop(stop: number) {
  const before = clamp(Math.floor(stop), 0, LAST_STOP - 1);
  return lerp(itemAt(STOP_XS, before), itemAt(STOP_XS, before + 1), stop - before);
}

export function isOnLand(x: number, z: number, margin: number) {
  if (x < MAIN_ISLAND.east - 3) return z < 12.4 - margin && z > -18 + margin;
  return ((x - CONTACT_X) / (7.4 - margin)) ** 2 + ((z + 1.2) / (7 - margin)) ** 2 < 1;
}

/** The nearest dry place on the contact island. */
export function pullOntoContactIsland(x: number, z: number): FlatPoint {
  const angle = Math.atan2((z + 1.2) / 6.4, (x - CONTACT_X) / 6.8);
  return [CONTACT_X + Math.cos(angle) * 6.8, -1.2 + Math.sin(angle) * 6.4];
}

export function isOnRiver(x: number) {
  return x > RIVER.west && x < RIVER.east;
}

export function isOnPier(x: number) {
  const isOnWestPier = x > RIVER.west - PIER_LENGTH && x <= RIVER.west;
  const isOnEastPier = x >= RIVER.east && x < RIVER.east + PIER_LENGTH;
  return isOnWestPier || isOnEastPier;
}

export const HIDDEN = { cat: 0, lostSign: 1, ladybird: 2, sleeper: 3, duck: 4, treasure: 5 } as const;
export const HIDDEN_COUNT = Object.keys(HIDDEN).length;

export const HIDDEN_PLACES: readonly FlatPoint[] = [
  [17.25, pathZ(17.25) + 5.4],
  [28.75, pathZ(28.75) - 7.6],
  [40.25, pathZ(40.25) + 5.2],
  [63.25, pathZ(63.25) - 7.6],
  [RIVER.middle, 2.7],
  [CONTACT_X - 3.6, -4.6],
];

/** True where a tree would stand in front of something hidden. */
export function wouldCoverHidden(x: number, z: number) {
  const [treasureX, treasureZ] = itemAt(HIDDEN_PLACES, HIDDEN.treasure);
  if (Math.hypot(x - treasureX, z - treasureZ) < 1.9) return true;
  return HIDDEN_PLACES.slice(0, HIDDEN.duck).some(([hiddenX, hiddenZ]) => {
    if (Math.abs(x - hiddenX) >= 2.3) return false;
    const isBehindPath = hiddenZ < pathZ(hiddenX);
    return isBehindPath ? z > hiddenZ - 1.8 : Math.abs(z - hiddenZ) < 2.2;
  });
}
