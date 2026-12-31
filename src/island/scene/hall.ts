import * as THREE from "three";
import { swingLimbs } from "./figure";
import type { Dovid } from "./dovid";
import type { HeldKeys, IslandEvents } from "./events";
import { addSideboard, addTrophy, createHurdle, createLogoBlock, INTERIORS, type Interior, type TechLogo } from "./interiors";
import { cream } from "./materials";
import { keepApart, mergeFixed } from "./mergeFixed";
import { clamp, damp } from "./motion";
import { add, addGroup, cylinder, matte, sharpBox } from "./shapes";
import { disposeScene, type Stage } from "./stage";

export const LAST_HALL = 2;

// The rooms are far below the island, so that neither is ever in the other's picture.
const FLOOR_Y = -80;
const WALK_SPEED = 7.5;
const WALK_IN_S = 1.1;
const WALK_IN_DISTANCE = 6.6;
const RUG = { x: -3.5, z: 0.5 };
const HURDLES = [-0.5, -0.27];
const HURDLE_REACH = 1.35;
/** After the last bit of scrolling he walks on to a whole hall. */
const SETTLE_AFTER_S = 0.28;
const FACING_RIGHT = 1.45;

const VIEW = {
  portrait: { distance: 14, height: 3.4, lookUp: 5.5, x: -1.2, dovidX: -1.4 },
  landscape: { distance: 10.6, height: 3, lookUp: 3.05, x: 0, dovidX: -3.4 },
};

interface Frame {
  seconds: number;
  secondsSinceLast: number;
}

/** The inside of a building: three halls next to each other, which he walks through. */
export function createHalls(
  stage: Stage,
  sun: THREE.DirectionalLight,
  dovid: Dovid,
  held: HeldKeys,
  events: IslandEvents,
) {
  const halls = addGroup(stage.scene, 0, FLOOR_Y, 0);
  halls.visible = false;
  const wall = matte("#fff", { roughness: 1 });
  const floor = matte("#fff", { roughness: 0.9 });
  const rug = matte("#fff", { roughness: 1 });
  keepApart(add(halls, sharpBox(110, 30, 0.4), wall, 26, 15, -4.2));
  keepApart(add(halls, sharpBox(110, 0.4, 16), floor, 26, -0.2, 3));
  add(halls, sharpBox(110, 0.36, 0.14), cream, 26, 0.18, -3.95);

  const addHall = () => {
    const hall = addGroup(halls);
    keepApart(add(hall, cylinder(2.3, 2.3, 0.05, 56), rug, RUG.x, 0.03, RUG.z)).scale.z = 0.62;
    return hall;
  };
  const demoHall = addHall();
  const techHall = addHall();
  const hardHall = addHall();
  addSideboard(demoHall);
  addTrophy(hardHall);
  const hurdles = HURDLES.map((share) => ({ share, group: keepApart(createHurdle(hardHall)) }));
  // A room is furnished the first time he enters it. Most visitors don't see them all, and the island opens sooner.
  const furnitureOfProject = new Map<number, THREE.Group>();
  function furnitureOf(project: number, interior: Interior) {
    const existing = furnitureOfProject.get(project);
    if (existing) return existing;
    const furniture = keepApart(addGroup(halls, 1.5, 0, 0));
    interior.furnish(furniture);
    mergeFixed(furniture);
    furnitureOfProject.set(project, furniture);
    return furniture;
  }
  for (const hall of [demoHall, techHall, hardHall]) mergeFixed(keepApart(hall));

  let blocks: THREE.Group[] = [];
  let position = 0;
  let cameraPosition = 0;
  let speed = 0;
  let depth = 0;
  let stride = 0;
  let target: number | null = null;
  let keyDirection = 0;
  let scrollDirection = 0;
  let settleIn = 0;
  let walkedIn = 0;
  let reportedHall = -1;

  const hallWidth = () => {
    const viewDistance = (stage.isPortrait ? VIEW.portrait : VIEW.landscape).distance + 3.6;
    return Math.tan(THREE.MathUtils.degToRad(stage.camera.fov / 2)) * 2 * viewDistance * stage.aspect * 1.04;
  };

  const nextHall = (from: number, direction: number, tolerance: number) =>
    clamp(direction > 0 ? Math.ceil(from - tolerance) : Math.floor(from + tolerance), 0, LAST_HALL);

  /** How fast he should walk now, in halls per second. */
  function wantedSpeed(width: number, secondsSinceLast: number) {
    if (settleIn > 0) {
      settleIn -= secondsSinceLast;
      if (settleIn <= 0 && target !== null) target = nextHall(target, scrollDirection, 0.16);
    }
    const walkSpeed = WALK_SPEED / width;
    const direction = Number(held.right) - Number(held.left);
    if (direction) {
      keyDirection = direction;
      target = null;
      return direction * walkSpeed;
    }
    if (keyDirection) {
      target = nextHall(position, keyDirection, 0.12);
      keyDirection = 0;
    }
    if (target === null) return 0;
    const way = target - position;
    if (Math.abs(way) < 0.002 && settleIn <= 0) {
      position = target;
      target = null;
      return 0;
    }
    return clamp(way * 4.5, walkSpeed * -1.5, walkSpeed * 1.5);
  }

  function walk(width: number, { secondsSinceLast }: Frame) {
    const isStill = stage.prefersStill();
    const wanted = wantedSpeed(width, secondsSinceLast);
    speed = isStill ? 0 : damp(speed, wanted, 10, secondsSinceLast);
    if (isStill && target !== null) {
      position = target;
      target = null;
    }
    position = clamp(position + speed * secondsSinceLast, 0, LAST_HALL);
    const isAtEnd = (position === 0 && speed < 0) || (position === LAST_HALL && speed > 0);
    if (isAtEnd) speed = 0;
    cameraPosition = isStill ? position : damp(cameraPosition, position, 6, secondsSinceLast);
  }

  function hurdleJump(x: number, width: number) {
    let height = 0;
    for (const { group } of hurdles) {
      const distance = Math.abs(x - (width * 2 + group.position.x));
      if (distance >= HURDLE_REACH) continue;
      height = Math.max(height, Math.cos(((distance / HURDLE_REACH) * Math.PI) / 2) * 1.25);
    }
    return height;
  }

  function moveDovid(width: number, { secondsSinceLast }: Frame) {
    const isStill = stage.prefersStill();
    walkedIn = isStill ? 1 : Math.min(1, walkedIn + secondsSinceLast / WALK_IN_S);
    const isWalkingIn = walkedIn < 1;
    const toFront = Number(held.down) - Number(held.up);
    if (!isStill) depth = clamp(depth + toFront * secondsSinceLast * 3.2, -1.1, 1.5);

    const x = (stage.isPortrait ? VIEW.portrait : VIEW.landscape).dovidX + position * width;
    const groundSpeed = Math.abs(speed) * width;
    const effort = isWalkingIn ? 1 : clamp((groundSpeed + Math.abs(toFront) * 3) / 4, 0, 1);
    stride += secondsSinceLast * (isWalkingIn ? 13 : 5 + groundSpeed * 1.05);
    const swing = Math.sin(stride) * effort;
    const jump = isWalkingIn || isStill ? 0 : hurdleJump(x, width);
    const stillToWalk = (1 - walkedIn) ** 2.2 * WALK_IN_DISTANCE;
    dovid.group.position.set(x - stillToWalk, FLOOR_Y + Math.abs(swing) * 0.07 + jump, 0.7 + depth);

    const facing = () => {
      if (isWalkingIn || speed * width > 0.4) return FACING_RIGHT;
      if (speed * width < -0.4) return -FACING_RIGHT;
      if (toFront) return toFront > 0 ? 0 : Math.PI;
      return 0.55 + stage.pointer.x * 0.25;
    };
    dovid.group.rotation.y = damp(dovid.group.rotation.y, facing(), 9, secondsSinceLast);
    if (jump > 0.05) {
      dovid.legs[0].rotation.x = jump * -1.1;
      dovid.legs[1].rotation.x = jump * 0.75;
      for (const arm of dovid.arms) arm.rotation.x = jump * -1.4;
    } else {
      swingLimbs(dovid, swing, 0.8, 0.7);
    }
    return x;
  }

  function moveBlocks(dovidX: number, width: number, seconds: number) {
    const isStill = stage.prefersStill();
    const { isPortrait } = stage;
    const spacing = isPortrait ? 1.12 : 1.5;
    blocks.forEach((block, index) => {
      block.scale.setScalar(isPortrait ? 0.92 : 1.12);
      const x = isPortrait ? -1.3 + (index - (blocks.length - 1) / 2) * spacing : 0.2 + index * spacing;
      const closeness = Math.max(0, 1 - Math.abs(width + x - dovidX) / 1.4);
      const hop = isStill ? 0 : Math.max(0, Math.sin(seconds * 2.2 - index * 0.7)) * 0.16 + closeness * 0.3;
      block.position.set(x, hop, isPortrait ? -1.9 : -1.6 + (index % 2) * 0.35);
      block.rotation.y = isStill ? 0 : Math.sin(seconds * 0.7 + index) * 0.16;
    });
  }

  function moveCamera(width: number) {
    const view = stage.isPortrait ? VIEW.portrait : VIEW.landscape;
    const x = view.x + cameraPosition * width;
    const sway = stage.isPortrait || stage.prefersStill() ? 0 : stage.pointer.x * 0.25;
    stage.camera.position.set(x + sway, FLOOR_Y + view.height, view.distance);
    stage.camera.lookAt(x, FLOOR_Y + view.lookUp, 0);
    sun.position.set(cameraPosition * width - 7, FLOOR_Y + 11, 10);
    sun.target.position.set(cameraPosition * width - 2, FLOOR_Y, -1);
  }

  return {
    where: () => target ?? position,

    walkTo(hall: number) {
      settleIn = 0;
      target = clamp(hall, 0, LAST_HALL);
    },

    step(direction: number) {
      settleIn = 0;
      target = clamp(Math.round(position) + direction, 0, LAST_HALL);
    },

    /** A bit of scrolling: part of a hall. */
    nudge(halls: number) {
      scrollDirection = halls;
      settleIn = SETTLE_AFTER_S;
      target = clamp((target ?? position) + halls, 0, LAST_HALL);
    },

    open(project: number, logos: readonly TechLogo[]) {
      const interior = INTERIORS[project];
      if (!interior) throw new RangeError(`No interior for project ${project}`);
      for (const block of blocks) {
        block.removeFromParent();
        disposeScene(block);
      }
      blocks = logos.map((logo) => {
        const block = createLogoBlock(logo);
        techHall.add(block);
        return block;
      });
      const furniture = furnitureOf(project, interior);
      for (const other of furnitureOfProject.values()) other.visible = other === furniture;
      wall.color.set(interior.wall);
      floor.color.set(interior.floor);
      rug.color.set(interior.rug);
      position = cameraPosition = speed = depth = keyDirection = settleIn = walkedIn = 0;
      target = null;
      reportedHall = -1;
      halls.visible = true;
      dovid.group.rotation.y = FACING_RIGHT;
    },

    close() {
      halls.visible = false;
    },

    update(frame: Frame) {
      const width = hallWidth();
      techHall.position.x = width;
      hardHall.position.x = width * 2;
      for (const { share, group } of hurdles) {
        group.position.x = (stage.isPortrait ? 0 : VIEW.landscape.dovidX) + width * share;
      }
      walk(width, frame);
      const dovidX = moveDovid(width, frame);
      moveBlocks(dovidX, width, frame.seconds);
      moveCamera(width);
      events.onHallMove(cameraPosition, stage.width * 1.04);
      const hall = Math.round(position);
      if (hall === reportedHall) return;
      reportedHall = hall;
      events.onHall(hall);
    },
  };
}
