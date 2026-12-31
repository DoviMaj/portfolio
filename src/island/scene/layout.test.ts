import { describe, expect, it } from "vitest";
import { HIDDEN_THINGS, PLACE_NAMES } from "../content/projects";
import {
  CONTACT_X,
  HIDDEN,
  HIDDEN_COUNT,
  HIDDEN_PLACES,
  isOnLand,
  isOnPier,
  isOnRiver,
  LAST_STOP,
  MAIN_ISLAND,
  nearestStop,
  pathZ,
  pullOntoContactIsland,
  RIVER,
  STOP_XS,
  stopAtX,
  wouldCoverHidden,
  xOfStop,
} from "./layout";

describe("the plan of the island", () => {
  it("has a place for every name on the page, and a text for everything hidden", () => {
    expect(PLACE_NAMES).toHaveLength(LAST_STOP + 1);
    expect(HIDDEN_THINGS).toHaveLength(HIDDEN_COUNT);
    expect(HIDDEN_PLACES).toHaveLength(HIDDEN_COUNT);
  });

  it("turns stops into places and back", () => {
    for (const stop of [0, 0.5, 1, 3.25, 6, 6.5, 7]) expect(stopAtX(xOfStop(stop))).toBeCloseTo(stop);
    expect(nearestStop(-20)).toBe(0);
    expect(nearestStop(500)).toBe(LAST_STOP);
  });

  it("keeps every stop and the whole path dry, apart from the river and its piers", () => {
    for (let x = 0; x <= CONTACT_X; x += 0.5) {
      const isBeforePier = x >= MAIN_ISLAND.east - 3 && x < RIVER.west;
      if (isOnRiver(x) || isOnPier(x) || isBeforePier) continue;
      expect(isOnLand(x, pathZ(x), 0.5), `the path at ${x}`).toBe(true);
    }
    for (const x of STOP_XS) expect(isOnRiver(x)).toBe(false);
  });

  it("has everything hidden within reach, apart from the duck", () => {
    HIDDEN_PLACES.forEach(([x, z], thing) => {
      expect(isOnLand(x, z, 0)).toBe(thing !== HIDDEN.duck);
      if (thing !== HIDDEN.duck) expect(wouldCoverHidden(x, z)).toBe(true);
    });
  });

  it("pulls him back onto the contact island", () => {
    for (const [x, z] of [
      [CONTACT_X + 30, 4],
      [CONTACT_X, -40],
      [CONTACT_X - 9, 9],
    ] as const) {
      expect(isOnLand(...pullOntoContactIsland(x, z), 0)).toBe(true);
    }
  });
});
