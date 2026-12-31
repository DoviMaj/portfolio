import * as THREE from "three";
import { dark, lampLight, steel, stone, trim, wood } from "../materials";
import { keepApart } from "../mergeFixed";
import { itemAt } from "../motion";
import { add, addGroup, box, cylinder, FULL_TURN, matte, polygon } from "../shapes";
import type { Building } from "./building";

/** One roof for each of the seven skills. */
export const SKILL_COLORS = ["#f2604a", "#ffc44d", "#4b6bf0", "#f58aa5", "#3fb39a", "#ff9350", "#a884f0"];

const CHIMNEY = { x: 1.85, z: -0.55 };
const PUFF_COUNT = 4;
const PARCEL_COLORS = [1, 3, 5];

function addGear(group: THREE.Group, radius: number, teeth: number, color: string, x: number, y: number) {
  const shape = new THREE.Shape();
  const corners = teeth * 4;
  for (let corner = 0; corner < corners; corner++) {
    const angle = (corner / corners) * FULL_TURN;
    const distance = corner % 4 < 2 ? radius : radius * 0.8;
    const [cornerX, cornerY] = [Math.cos(angle) * distance, Math.sin(angle) * distance];
    if (corner === 0) shape.moveTo(cornerX, cornerY);
    else shape.lineTo(cornerX, cornerY);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * 0.3, 0, FULL_TURN, true);
  shape.holes.push(hole);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.09,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 2,
  });
  return keepApart(add(group, geometry, matte(color, { roughness: 0.45, metalness: 0.25 }), x, y, 0.9));
}

function addRoofs(group: THREE.Group) {
  const slope = polygon([
    [0, 0],
    [0.62, 0],
    [0, 0.78],
  ]);
  SKILL_COLORS.forEach((color, index) => {
    const x = -2.19 + index * 0.627;
    add(group, new THREE.ExtrudeGeometry(slope, { depth: 1.86, bevelEnabled: false }), matte(color), x, 1.84, -0.98);
    add(group, box(0.03, 0.5, 1.5, 0.01), lampLight, x - 0.01, 2.14, -0.05).castShadow = false;
  });
}

function addWorkbench(group: THREE.Group) {
  add(group, box(1.72, 1.22, 0.06, 0.02), wood, -0.75, 0.75, 0.86);
  add(group, box(1.52, 1.1, 0.06, 0.01), matte("#5a3a22"), -0.75, 0.7, 0.88);
  add(group, box(1.4, 0.3, 0.05, 0.01), lampLight, -0.75, 1.08, 0.9);
  add(group, box(1.3, 0.08, 0.4, 0.02), wood, -0.75, 0.52, 1.08);
  for (const x of [-1.3, -0.2]) add(group, box(0.08, 0.42, 0.3, 0.01), wood, x, 0.3, 1.08);
  [
    { color: "#f2604a", x: -1.15 },
    { color: "#4b6bf0", x: -0.85 },
    { color: "#3fb39a", x: -0.5 },
  ].forEach(({ color, x }, index) => {
    add(group, box(0.2, 0.16 + index * 0.04, 0.2, 0.03), matte(color), x, 0.64 + index * 0.02, 1.1);
  });
  add(group, box(0.36, 0.5, 0.05, 0.02), wood, -1.95, 1, 0.88);
  add(group, box(0.27, 0.4, 0.05, 0.02), lampLight, -1.95, 1, 0.9);
}

function addConveyor(group: THREE.Group) {
  add(group, box(1.7, 0.1, 0.6, 0.03), dark, 2.95, 0.5, 0.1);
  for (const z of [0.42, -0.22]) add(group, box(1.74, 0.05, 0.08, 0.01), steel, 2.95, 0.55, z);
  for (const x of [2.5, 3.6]) {
    for (const z of [-0.18, 0.38]) add(group, cylinder(0.035, 0.035, 0.46, 10), steel, x, 0.23, z);
  }
  add(group, box(0.06, 0.62, 0.74, 0.01), dark, 2.26, 0.78, 0.1);
  return PARCEL_COLORS.map((colorIndex) => {
    const parcel = keepApart(addGroup(group));
    add(parcel, box(0.34, 0.32, 0.36, 0.04), matte(itemAt(SKILL_COLORS, colorIndex)), 0, 0.17, 0);
    // A tick on the front: this one is done.
    add(parcel, box(0.035, 0.09, 0.02, 0.005), trim, -0.05, 0.16, 0.19).rotation.z = 0.8;
    add(parcel, box(0.035, 0.16, 0.02, 0.005), trim, 0.03, 0.2, 0.19).rotation.z = -0.75;
    return parcel;
  });
}

function addSmoke(group: THREE.Group) {
  add(group, cylinder(0.16, 0.19, 1.5), matte("#c4573f"), CHIMNEY.x, 2.55, CHIMNEY.z);
  add(group, cylinder(0.21, 0.21, 0.12), stone, CHIMNEY.x, 3.3, CHIMNEY.z);
  return Array.from({ length: PUFF_COUNT }, () => {
    const smoke = matte("#ffffff", { transparent: true, opacity: 0.85, roughness: 1 });
    const puff = add(group, new THREE.IcosahedronGeometry(0.2, 2), smoke, CHIMNEY.x, 3.5, CHIMNEY.z);
    puff.castShadow = false;
    return puff;
  });
}

export function createWorkshop(): Building {
  const group = new THREE.Group();
  add(group, box(4.8, 0.14, 2.2, 0.03), stone, 0, 0.07, 0);
  add(group, box(4.5, 1.62, 1.85, 0.03), matte("#f0dcb8"), 0, 0.94, -0.05);
  add(group, box(4.62, 0.12, 1.95, 0.02), wood, 0, 1.78, -0.05);
  addRoofs(group);
  addWorkbench(group);
  const bigGear = addGear(group, 0.46, 12, "#ffc44d", 0.78, 1.2);
  const middleGear = addGear(group, 0.31, 8, "#f2604a", 1.43, 0.88);
  const smallGear = addGear(group, 0.24, 6, "#4b6bf0", 1.62, 1.42);
  const puffs = addSmoke(group);
  const parcels = addConveyor(group);

  const moveParcels = (seconds: number) => {
    parcels.forEach((parcel, index) => {
      const way = (seconds * 0.16 + index / parcels.length) % 1;
      parcel.position.set(2.2 + way * 1.45, 0.55, 0.1);
      parcel.scale.setScalar(Math.max(0.0001, Math.min(1, way * 8, (1 - way) * 8)));
    });
  };
  moveParcels(1);
  return {
    group,
    animate(seconds) {
      bigGear.rotation.z = seconds * 0.6;
      middleGear.rotation.z = seconds * -0.9 + 0.2;
      smallGear.rotation.z = seconds * 1.2;
      puffs.forEach((puff, index) => {
        const rise = (seconds * 0.22 + index / PUFF_COUNT) % 1;
        puff.position.set(CHIMNEY.x + rise * 0.5, 3.45 + rise * 1.3, CHIMNEY.z);
        puff.scale.setScalar(0.5 + rise * 1.3);
        puff.material.opacity = (1 - rise) * 0.85;
      });
      moveParcels(seconds);
    },
  };
}
