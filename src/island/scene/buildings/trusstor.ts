import * as THREE from "three";
import { AGENT_COLORS, createFigure } from "../figure";
import { dark, glass, lampLight, red, white } from "../materials";
import { keepApart } from "../mergeFixed";
import { itemAt } from "../motion";
import { add, addGroup, box, cylinder, glowing, matte, sharpBox, sphere, sphereBand } from "../shapes";
import type { Building } from "./building";

const MAST_X = 1.2;
const yellow = matte("#f0a531");
const concrete = matte("#d9d4cd");
const helmet = matte("#ffd21f", { roughness: 0.35 });

const WORKERS = [
  { x: -1.75, y: 0, z: 1.35, turn: -0.5, needsHelp: false },
  { x: 0.35, y: 0, z: 1.2, turn: 0, needsHelp: true },
  { x: 0.18, y: 2.14, z: 0.3, turn: 0.5, needsHelp: false },
];

function addShell(site: THREE.Group) {
  const floors = 4;
  for (let floor = 0; floor < floors; floor++) {
    add(site, box(2, 0.1, 1.5, 0.02), concrete, -0.4, 0.05 + floor * 0.68, 0);
    if (floor === floors - 1) continue;
    for (const x of [-1.3, -0.4, 0.5]) {
      for (const z of [-0.65, 0.65]) add(site, sharpBox(0.09, 0.6, 0.09), yellow, x, 0.4 + floor * 0.68, z);
    }
  }
}

function addCrane(site: THREE.Group) {
  for (let section = 0; section < 9; section++) {
    const y = 0.2 + section * 0.42;
    for (const x of [-0.13, 0.13]) {
      for (const z of [-0.13, 0.13]) add(site, sharpBox(0.045, 0.42, 0.045), yellow, MAST_X + x, y, z);
    }
    add(site, sharpBox(0.035, 0.48, 0.035), yellow, MAST_X, y, 0.13).rotation.z = section % 2 ? 0.55 : -0.55;
  }
  const arm = keepApart(addGroup(site, MAST_X, 4, 0));
  add(arm, box(3.5, 0.14, 0.16, 0.02), yellow, -1, 0.08, 0);
  add(arm, box(0.42, 0.42, 0.42, 0.03), dark, 0.7, 0.02, 0);
  add(arm, box(0.3, 0.34, 0.34, 0.04), lampLight, -0.1, -0.16, 0.14);
  add(arm, sharpBox(0.02, 1, 0.02), dark, -2.1, -0.5, 0);
  add(arm, box(0.6, 0.2, 0.36, 0.03), red, -2.1, -1.05, 0);
  return arm;
}

/** The pin above a worker: green when all is well, red when someone should look. */
function addPin(site: THREE.Group, x: number, y: number, z: number, needsHelp: boolean) {
  const pin = keepApart(addGroup(site, x, y, z));
  const light = glowing(needsHelp ? "#ff4b33" : "#25c79a", 0.8);
  add(pin, sphere(0.15, 20, 14), light, 0, 0.27, 0);
  add(pin, new THREE.ConeGeometry(0.125, 0.27, 20), light, 0, 0.1, 0).rotation.x = Math.PI;
  add(pin, sphere(0.06, 14, 10), white, 0, 0.27, 0.12);
  return pin;
}

function addDigger(site: THREE.Group) {
  const digger = addGroup(site, 2.35, 0, 1.15);
  digger.rotation.y = -0.5;
  for (const z of [-0.24, 0.24]) add(digger, box(0.92, 0.24, 0.2, 0.1), dark, 0, 0.14, z);
  add(digger, box(0.78, 0.3, 0.6, 0.06), yellow, 0, 0.42, 0);
  add(digger, box(0.36, 0.42, 0.44, 0.04), yellow, -0.12, 0.76, 0);
  add(digger, box(0.3, 0.26, 0.46, 0.02), glass, -0.09, 0.8, 0);
  add(digger, box(0.75, 0.12, 0.12, 0.03), yellow, 0.55, 0.85, 0).rotation.z = 0.6;
  add(digger, box(0.62, 0.1, 0.1, 0.03), yellow, 1, 0.78, 0).rotation.z = -1;
  add(digger, box(0.26, 0.26, 0.34, 0.04), dark, 1.16, 0.42, 0).rotation.z = 0.4;
}

export function createBuildingSite(): Building {
  const group = new THREE.Group();
  addShell(group);
  const craneArm = addCrane(group);
  const pins = WORKERS.map(({ x, y, z, turn, needsHelp }, index) => {
    const worker = createFigure({ ...itemAt(AGENT_COLORS, index), clothes: "#ff7a1f" });
    worker.group.scale.setScalar(0.72);
    worker.group.position.set(x, y, z);
    worker.group.rotation.y = turn;
    add(worker.head, sphereBand(0.33, 24, 12, 0, Math.PI / 2), helmet, 0, 0.42, 0).scale.y = 0.9;
    add(worker.head, cylinder(0.37, 0.37, 0.035, 24), helmet, 0, 0.42, 0.04);
    group.add(worker.group);
    return addPin(group, x, y + 0.98, z, needsHelp);
  });
  addDigger(group);
  [-2.6, -1.9, -1.2].forEach((x, index) => {
    add(group, box(0.62, 0.16, 0.05, 0.01), index % 2 ? white : red, x, 0.42, 2);
    for (const side of [-0.24, 0.24]) add(group, box(0.05, 0.5, 0.05, 0.01), white, x + side, 0.25, 2);
  });
  return {
    group,
    animate(seconds) {
      craneArm.rotation.y = Math.sin(seconds * 0.35) * 0.55;
      pins.forEach((pin, index) => {
        pin.position.y = itemAt(WORKERS, index).y + 0.98 + Math.sin(seconds * 2.4 + index) * 0.06;
        pin.rotation.y = Math.sin(seconds + index) * 0.4;
      });
    },
  };
}
