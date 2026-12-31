import * as THREE from "three";
import { dark, glass, gold, lampLight, stone, trim, wood } from "../materials";
import { keepApart } from "../mergeFixed";
import { textSign } from "../paint";
import { add, addGroup, box, cylinder, gable, matte, pyramid, sharpBox, sphere } from "../shapes";
import type { Building } from "./building";

const CLOCK_Y = 2.72;
const brick = matte("#c4573f");
const darkBrick = matte("#a94632");
const slate = matte("#3d4a63");

function addWing(school: THREE.Group, x: number) {
  add(school, box(1.6, 1.45, 1.5, 0.03), brick, x, 0.86, -0.1);
  add(school, box(1.74, 0.1, 1.64, 0.02), trim, x, 1.62, -0.1);
  add(school, pyramid(1.85, 0.6, 1.75), slate, x, 1.96, -0.1);
  for (const windowX of [x - 0.38, x + 0.38]) {
    for (const y of [0.62, 1.22]) {
      add(school, box(0.36, 0.42, 0.05, 0.02), trim, windowX, y, 0.65);
      add(school, box(0.27, 0.33, 0.05, 0.02), lampLight, windowX, y, 0.67);
      add(school, sharpBox(0.025, 0.33, 0.02), trim, windowX, y, 0.7);
    }
  }
}

function addEntrance(school: THREE.Group) {
  add(school, box(1.75, 1.75, 1.7, 0.03), darkBrick, 0, 1, 0);
  add(school, box(2.05, 0.3, 0.62, 0.02), trim, 0, 1.62, 1.02);
  add(school, gable(2.2, 0.58, 0.66), trim, 0, 1.77, 1.02);
  add(school, gable(1.6, 0.4, 0.04), brick, 0, 1.84, 1.37);
  for (const x of [-0.86, -0.42, 0.42, 0.86]) {
    add(school, cylinder(0.075, 0.085, 1.22, 20), trim, x, 0.86, 1.2);
    for (const y of [0.27, 1.45]) add(school, box(0.22, 0.07, 0.22, 0.015), trim, x, y, 1.2);
  }
  add(school, box(0.56, 0.92, 0.06, 0.02), wood, 0, 0.66, 0.87);
  add(school, sharpBox(0.02, 0.9, 0.02), dark, 0, 0.66, 0.91);
  for (const x of [0.1, -0.1]) add(school, sphere(0.025, 10, 8), gold, x, 0.62, 0.92);
  for (let step = 0; step < 3; step++) {
    add(school, box(2.1 + step * 0.22, 0.075, 0.3, 0.01), stone, 0, 0.19 - step * 0.065, 1.42 + step * 0.17);
  }
  const sign = textSign("learnctl school", 1.86, 0.276, {
    background: "#fff3dc",
    color: "#7a2a1c",
    font: "700 50px Georgia, serif",
  });
  sign.position.set(0, 1.62, 1.335);
  school.add(sign);
}

function addClockTower(school: THREE.Group) {
  add(school, box(0.86, 1.35, 0.86, 0.03), brick, 0, 2.5, -0.1);
  add(school, box(1.02, 0.1, 1.02, 0.02), trim, 0, 3.2, -0.1);
  for (const x of [-0.33, 0.33]) {
    for (const z of [-0.43, 0.23]) add(school, box(0.1, 0.5, 0.1, 0.01), trim, x, 3.48, z);
  }
  const bell = keepApart(add(school, cylinder(0.07, 0.19, 0.28, 24), gold, 0, 3.5, -0.1));
  add(school, pyramid(1.12, 0.72, 1.12), slate, 0, 4.08, -0.1);
  add(school, sphere(0.06, 14, 10), gold, 0, 4.48, -0.1);
  add(school, cylinder(0.31, 0.31, 0.05, 40), trim, 0, CLOCK_Y, 0.35).rotation.x = Math.PI / 2;
  add(school, new THREE.TorusGeometry(0.31, 0.035, 10, 40), gold, 0, CLOCK_Y, 0.38);
  const addHand = (length: number, width: number) => {
    const hand = keepApart(addGroup(school, 0, CLOCK_Y, 0.39));
    add(hand, sharpBox(width, length, 0.015), dark, 0, length / 2, 0);
    return hand;
  };
  return { bell, minuteHand: addHand(0.2, 0.03), hourHand: addHand(0.14, 0.04) };
}

function addSchoolBus(school: THREE.Group) {
  const bus = addGroup(school, 3.15, 0, 1);
  bus.rotation.y = -0.22;
  add(bus, box(1.55, 0.62, 0.66, 0.09), gold, 0, 0.55, 0);
  add(bus, box(0.34, 0.34, 0.6, 0.06), gold, 0.88, 0.4, 0);
  add(bus, box(1.6, 0.06, 0.7, 0.02), dark, 0, 0.4, 0);
  for (const x of [-0.52, -0.16, 0.2, 0.54]) add(bus, box(0.27, 0.22, 0.03, 0.02), glass, x, 0.68, 0.33);
  for (const x of [-0.5, 0.62]) {
    for (const z of [-0.3, 0.3]) add(bus, cylinder(0.17, 0.17, 0.12, 24), dark, x, 0.17, z).rotation.x = Math.PI / 2;
  }
  add(bus, sphere(0.05, 12, 8), lampLight, 1.05, 0.42, 0.18);
}

export function createSchool(): Building {
  const group = new THREE.Group();
  add(group, box(5, 0.16, 2.1, 0.03), stone, 0, 0.08, 0);
  addWing(group, -1.65);
  addWing(group, 1.65);
  addEntrance(group);
  const { bell, minuteHand, hourHand } = addClockTower(group);
  add(group, cylinder(0.03, 0.035, 2.7), trim, -2.75, 1.35, 1);
  const flag = keepApart(add(group, box(0.72, 0.44, 0.03, 0.01), matte("#4b6bf0"), -2.38, 2.45, 1));
  addSchoolBus(group);
  return {
    group,
    animate(seconds) {
      minuteHand.rotation.z = seconds * -0.6;
      hourHand.rotation.z = seconds * -0.05 - 2;
      bell.rotation.z = Math.sin(seconds * 2.4) * 0.22;
      flag.rotation.y = Math.sin(seconds * 2.6) * 0.18;
    },
  };
}
