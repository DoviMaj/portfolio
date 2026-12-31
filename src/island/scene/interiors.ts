import * as THREE from "three";
import { cream, dark, gold, red, trim, wood } from "./materials";
import { mergeFixed } from "./mergeFixed";
import { itemAt } from "./motion";
import { canvasTexture, createCanvas } from "./paint";
import { add, addGroup, box, cylinder, glowing, lathe, matte, sharpBox, sphere } from "./shapes";
import { SKILL_COLORS } from "./buildings/skills";

// Furniture for the left side of the first hall, one set for each building.

export interface TechLogo {
  /** The logo, drawn in a square of 24 by 24. */
  path: string;
  background: string;
  color: string;
}

const LEAF_COLORS = ["#2f7d4f", "#3f9457"];
const BRICK_COLORS = ["#ffc44d", "#6f9bff", "#f2604a"];
const leaves = LEAF_COLORS.map((color) => matte(color, { flatShading: true, roughness: 1 }));

function addPlant(room: THREE.Group, x: number, z: number) {
  add(room, cylinder(0.34, 0.26, 0.5), red, x, 0.25, z);
  for (let leaf = 0; leaf < 5; leaf++) {
    const angle = leaf * 1.3;
    const shape = new THREE.ConeGeometry(0.16, 1.3, 6);
    const [leafX, leafZ] = [x + Math.sin(angle) * 0.16, z + Math.cos(angle) * 0.16];
    add(room, shape, itemAt(leaves, leaf % 2), leafX, 1, leafZ).rotation.set(
      Math.cos(angle) * 0.35,
      0,
      Math.sin(angle) * -0.35,
    );
  }
}

function furnishTabrow(room: THREE.Group) {
  add(room, cylinder(0.9, 1, 0.5), dark, -7.6, 0.25, -2.4);
  add(room, cylinder(0.5, 0.5, 1.1), glowing("#ffe9a3", 2.2), -7.6, 1.1, -2.4);
  add(room, new THREE.ConeGeometry(0.8, 0.6, 32), red, -7.6, 1.95, -2.4);
  addPlant(room, -2.3, -2.9);
}

function furnishStorefront(room: THREE.Group) {
  for (const x of [-8.4, -5.6]) add(room, cylinder(0.05, 0.05, 2.6), dark, x, 1.3, -2.8);
  add(room, cylinder(0.05, 0.05, 2.9), dark, -7, 2.6, -2.8).rotation.z = Math.PI / 2;
  ["#ffc44d", "#4b6bf0", "#fff", "#3fb39a", "#f2604a", "#2b2438"].forEach((color, index) => {
    const garment = add(room, box(0.14, 1.35, 0.95, 0.06), matte(color, { roughness: 1 }), -8.05 + index * 0.42, 1.8, -2.8);
    garment.rotation.y = 0.25;
  });
}

function furnishLearnctl(room: THREE.Group) {
  add(room, box(2.3, 1.5, 0.1, 0.03), wood, -7.5, 2.5, -3.9);
  add(room, box(2.1, 1.3, 0.06, 0.01), matte("#23493f"), -7.5, 2.5, -3.84);
  [
    { x: -8, y: 2.8, width: 0.8 },
    { x: -7.85, y: 2.5, width: 1.1 },
    { x: -8.1, y: 2.2, width: 0.6 },
  ].forEach(({ x, y, width }) => add(room, sharpBox(width, 0.05, 0.01), trim, x, y, -3.8));
  add(room, box(1.7, 0.1, 0.9, 0.03), wood, -7.5, 1.05, -2.6);
  for (const x of [-8.2, -6.8]) add(room, box(0.1, 1, 0.7, 0.02), wood, x, 0.5, -2.6);
  ["#f2604a", "#4b6bf0", "#ffc44d"].forEach((color, index) => {
    const book = add(room, box(0.6 - index * 0.05, 0.12, 0.42, 0.02), matte(color), -7.95, 1.16 + index * 0.125, -2.6);
    book.rotation.y = index * 0.2;
  });
  add(room, cylinder(0.16, 0.2, 0.08), wood, -7.05, 1.14, -2.55);
  add(room, cylinder(0.03, 0.03, 0.2), gold, -7.05, 1.24, -2.55);
  add(room, new THREE.IcosahedronGeometry(0.29, 3), matte("#4b9bd6", { roughness: 0.4 }), -7.05, 1.6, -2.55);
  const continent = new THREE.IcosahedronGeometry(0.13, 1);
  add(room, continent, itemAt(leaves, 1), -6.93, 1.7, -2.385);
  add(room, continent.clone(), itemAt(leaves, 1), -7.19, 1.55, -2.4);
}

function furnishSkills(room: THREE.Group) {
  SKILL_COLORS.forEach((color, index) => {
    add(room, sphere(0.17, 24, 16), glowing(color, 0.55), -8.65 + index * 0.33, 1.42, -2.55 - (index % 2) * 0.25);
  });
  add(room, box(2.4, 0.16, 1, 0.04), wood, -7.7, 1.15, -2.7);
  for (const x of [-8.7, -6.7]) add(room, box(0.16, 1.1, 0.8, 0.03), wood, x, 0.55, -2.7);
}

function furnishTrusstor(room: THREE.Group) {
  ["#d9d4cd", "#c9c3bb", "#d9d4cd"].forEach((color, index) => {
    add(room, box(2 - index * 0.55, 0.62, 1.1, 0.05), matte(color), -7.7, 0.31 + index * 0.63, -2.6);
  });
  const orange = matte("#ff7a1f");
  for (const x of [-5.5, -4.8]) {
    add(room, new THREE.ConeGeometry(0.28, 0.8, 24), orange, x, 0.44, -2.9);
    add(room, box(0.7, 0.07, 0.7, 0.02), orange, x, 0.04, -2.9);
  }
}

function furnishOdin(room: THREE.Group) {
  const spines = BRICK_COLORS.map((color) => matte(color, { roughness: 0.6 }));
  for (let shelf = 0; shelf < 3; shelf++) {
    add(room, box(3, 0.12, 0.7, 0.03), wood, -7.4, 0.9 + shelf * 1.25, -3.4);
    for (let index = 0; index < 9; index++) {
      const height = 0.6 + ((index * 7 + shelf * 3) % 4) * 0.09;
      const spine = itemAt(spines, (index + shelf * 2) % spines.length);
      add(room, box(0.2, height, 0.5, 0.03), spine, -8.65 + index * 0.29, 1.32 + shelf * 1.25, -3.4);
    }
  }
}

export interface Interior {
  wall: string;
  floor: string;
  rug: string;
  furnish: (room: THREE.Group) => void;
}

export const INTERIORS: Record<number, Interior> = {
  1: { wall: "#c04a68", floor: "#d9a778", rug: "#fff0e0", furnish: furnishStorefront },
  2: { wall: "#24398f", floor: "#8a5f3f", rug: "#f2604a", furnish: furnishTabrow },
  3: { wall: "#2a7f74", floor: "#a9764d", rug: "#ffc44d", furnish: furnishLearnctl },
  4: { wall: "#a9502b", floor: "#6f4430", rug: "#ffc44d", furnish: furnishSkills },
  5: { wall: "#d98f2b", floor: "#a7a19a", rug: "#2f7d6d", furnish: furnishTrusstor },
  6: { wall: "#5b479f", floor: "#8a5f3f", rug: "#ffc44d", furnish: furnishOdin },
};

/** The desk and shelf that stand in the first hall of every building. */
export function addSideboard(hall: THREE.Group) {
  add(hall, box(9.4, 0.16, 1.3, 0.05), wood, 2.9, 0.92, -3.3);
  add(hall, box(9.1, 0.72, 1.1, 0.04), matte("#6f4630"), 2.9, 0.46, -3.35);
  for (const x of [0.4, 2.9, 5.4]) add(hall, cylinder(0.05, 0.05, 0.12, 12), cream, x, 0.5, -2.78).rotation.x = Math.PI / 2;
  ["#f2604a", "#ffc44d", "#3fb39a", "#4b6bf0", "#f58aa5"].forEach((color, index) => {
    const book = box(0.17, 0.5 + (index % 3) * 0.08, 0.42, 0.02);
    add(hall, book, matte(color), 6.2 + index * 0.2, 1.27 + (index % 3) * 0.04, -3.3);
  });
  add(hall, cylinder(0.16, 0.13, 0.34), cream, -1.1, 1.17, -3.2);
  for (const lean of [-1, 0, 1]) {
    const leaf = new THREE.ConeGeometry(0.08, 0.62, 6);
    add(hall, leaf, itemAt(leaves, 1), -1.1 + lean * 0.08, 1.6, -3.2).rotation.z = lean * -0.35;
  }
}

/** The cup on a stand in the last hall: this was hard, and it worked out. */
export function addTrophy(hall: THREE.Group) {
  const stand = addGroup(hall, -6.1, 0, -2.4);
  add(stand, cylinder(0.62, 0.7, 0.6, 36), cream, 0, 0.3, 0);
  add(stand, cylinder(0.2, 0.3, 0.18, 24), gold, 0, 0.7, 0);
  add(stand, cylinder(0.06, 0.06, 0.3, 16), gold, 0, 0.9, 0);
  const cup = lathe(
    [
      [0.04, 0],
      [0.22, 0.1],
      [0.36, 0.34],
      [0.4, 0.62],
      [0.36, 0.62],
      [0.3, 0.36],
      [0.02, 0.16],
    ],
    36,
  );
  add(stand, cup, gold, 0, 1.02, 0);
  for (const side of [-1, 1]) {
    const handle = new THREE.TorusGeometry(0.16, 0.035, 10, 24, Math.PI);
    add(stand, handle, gold, side * 0.38, 1.42, 0).rotation.z = (-side * Math.PI) / 2;
  }
}

/** A hurdle to jump over, with red and white bars. */
export function createHurdle(hall: THREE.Group) {
  const hurdle = addGroup(hall, 0, 0, 0.8);
  for (const z of [-1, 1]) {
    add(hurdle, box(0.12, 0.92, 0.12, 0.02), cream, 0, 0.46, z);
    add(hurdle, box(0.6, 0.08, 0.14, 0.02), cream, 0, 0.04, z);
  }
  for (let bar = 0; bar < 5; bar++) add(hurdle, box(0.1, 0.2, 0.42, 0.02), bar % 2 ? cream : red, 0, 0.72, -0.84 + bar * 0.42);
  mergeFixed(hurdle);
  return hurdle;
}

/** A toy block with the logo of a tool on its front. */
export function createLogoBlock({ path, background, color }: TechLogo) {
  const pixels = 256;
  const { canvas, brush } = createCanvas(pixels, pixels);
  brush.fillStyle = background;
  brush.fillRect(0, 0, pixels, pixels);
  brush.translate(48, 48);
  brush.scale(160 / 24, 160 / 24);
  brush.fillStyle = color;
  brush.fill(new Path2D(path));
  const block = new THREE.Group();
  add(block, box(0.98, 0.98, 0.98, 0.09), matte(background, { roughness: 0.5 }), 0, 0.5, 0);
  const logo = new THREE.MeshBasicMaterial({ map: canvasTexture(canvas), toneMapped: false });
  add(block, new THREE.PlaneGeometry(0.84, 0.84), logo, 0, 0.5, 0.495).castShadow = false;
  return block;
}
