import * as THREE from "three";
import type { HeldKeys } from "./events";
import {
  EAST_END,
  isOnLand,
  isOnRiver,
  pathZ,
  PIER_LENGTH,
  pullOntoContactIsland,
  RIVER,
  STOP_XS,
  xOfStop,
  type Obstacle,
} from "./layout";
import { clamp, damp } from "./motion";

const KEY_SPEED = 7.4;
const CLICK_SPEED = 8.4;
const PATH_SPEED = { near: 9.6, far: 17, boat: 6.4 };
const FAR = 18.4;
const PIER_HALF_WIDTH = 0.75;
/** He walks a little in front of the middle of the path. */
const IN_FRONT_OF_PATH = 0.1;

/**
 * How he is being moved: along the path by scrolling, along the path to a building, straight to a clicked place, or with
 * the arrow keys.
 */
type Mode = "scroll" | "visit" | "click" | "keys";

/** Where he is on the island, seen from above, and how he gets around. x and y of the vectors are x and z there. */
export function createWalker(held: HeldKeys, prefersStill: () => boolean, obstacles: readonly Obstacle[]) {
  const place = new THREE.Vector2(0, pathZ(0) + IN_FRONT_OF_PATH);
  const velocity = new THREE.Vector2();
  const goal = new THREE.Vector2();
  let mode: Mode = "scroll";
  let scrolledTo = 0;
  let goalX = 0;

  const isOnPath = () => mode === "scroll" || mode === "visit";

  function readKeys() {
    const right = Number(held.right) - Number(held.left);
    const down = Number(held.down) - Number(held.up);
    if (right || down) {
      mode = "keys";
      goal.set(right, down).setLength(KEY_SPEED);
    } else if (mode === "keys") {
      goal.set(0, 0);
    }
  }

  function accelerate(secondsSinceLast: number) {
    if (mode === "keys") {
      velocity.x = damp(velocity.x, goal.x, 12, secondsSinceLast);
      velocity.y = damp(velocity.y, goal.y, 12, secondsSinceLast);
      return;
    }
    if (mode === "scroll") goalX = xOfStop(scrolledTo);
    const wayLeft = Math.abs(goalX - place.x);
    if (isOnPath()) {
      // Aims at a place just ahead, so that he follows the bends.
      const aheadX = place.x + clamp(goalX - place.x, -0.9, 0.9);
      goal.set(aheadX, pathZ(aheadX) + IN_FRONT_OF_PATH);
    }
    const way = goal.clone().sub(place);
    const distance = way.length();
    const topSpeed = () => {
      if (!isOnPath()) return CLICK_SPEED;
      if (isOnRiver(place.x)) return PATH_SPEED.boat;
      return wayLeft > FAR ? PATH_SPEED.far : PATH_SPEED.near;
    };
    const stillToGo = isOnPath() ? Math.max(wayLeft, distance) : distance;
    const speed = distance < 0.03 ? 0 : Math.min(topSpeed(), stillToGo * 4.2);
    velocity.lerp(way.setLength(speed), 1 - Math.exp(-9 * secondsSinceLast));
    if (prefersStill() && isOnPath()) {
      place.set(goalX, pathZ(goalX) + IN_FRONT_OF_PATH);
      velocity.set(0, 0);
    }
  }

  /** The river can only be crossed from the piers, and nobody walks into the sea. */
  function stayDry(secondsSinceLast: number) {
    const pierZ = pathZ(RIVER.west);
    const isBesidePier = Math.abs(place.y - pierZ) > PIER_HALF_WIDTH;
    if (place.x > RIVER.west - 4.3 && place.x < RIVER.east + 4.3) {
      if (!isBesidePier) place.y = damp(place.y, pierZ, 8, secondsSinceLast);
      else if (place.x < RIVER.middle) place.x = Math.min(place.x, RIVER.west - 4.2);
      else place.x = Math.max(place.x, RIVER.east + 4.2);
    }
    const isPastPier = place.x > RIVER.east + PIER_LENGTH - 0.1;
    if (isPastPier && isBesidePier && !isOnLand(place.x, place.y, 0.6)) {
      place.set(...pullOntoContactIsland(place.x, place.y));
    }
  }

  function walkAround(obstacle: Obstacle) {
    const wayX = place.x - obstacle.x;
    const wayZ = place.y - obstacle.z;
    const distance = Math.hypot(wayX, wayZ);
    if (distance >= obstacle.radius || distance < 0.001) return;
    place.x = obstacle.x + (wayX / distance) * obstacle.radius;
    place.y = obstacle.z + (wayZ / distance) * obstacle.radius;
  }

  return {
    place,
    velocity,
    getMode: () => mode,
    hasReached: (x: number) => Math.abs(x - place.x) < 0.7,

    /** 2.5 is halfway between stop 2 and stop 3. */
    scrollTo(stop: number) {
      scrolledTo = stop;
      mode = "scroll";
    },

    visit(stop: number) {
      goalX = STOP_XS[stop] ?? place.x;
      goal.set(goalX, pathZ(goalX) + IN_FRONT_OF_PATH);
      mode = "visit";
      return goal;
    },

    walkTo(x: number, z: number) {
      mode = "click";
      goal.set(clamp(x, -7, EAST_END - 2), clamp(z, -14, 11));
      if (goal.x > RIVER.west - 1 && goal.x < RIVER.east + 1) {
        const bank = goal.x < RIVER.middle ? RIVER.west - 0.6 : RIVER.east + 0.6;
        goal.set(bank, pathZ(RIVER.west));
      }
      const isAcrossRiver = goal.x > RIVER.west !== place.x > RIVER.west;
      if (isAcrossRiver || isOnRiver(place.x)) {
        mode = "visit";
        goalX = goal.x;
      }
      return goal;
    },

    update(secondsSinceLast: number) {
      readKeys();
      accelerate(secondsSinceLast);
      place.addScaledVector(velocity, secondsSinceLast);
      place.set(clamp(place.x, -7.2, EAST_END - 1.8), clamp(place.y, -14, 11));
      stayDry(secondsSinceLast);
      if (!isOnPath()) obstacles.forEach(walkAround);
    },
  };
}
