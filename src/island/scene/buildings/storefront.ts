import * as THREE from "three";
import { brass, lampLight } from "../materials";
import { textSign } from "../paint";
import { add, addGroup, box, cylinder, lathe, matte, sphere, tube, type FlatPoint } from "../shapes";
import type { Building } from "./building";

type Garment = "gown" | "coat" | "suit";

const OUTLINES: Record<Garment, readonly FlatPoint[]> = {
  gown: [
    [0.27, 0],
    [0.2, 0.2],
    [0.11, 0.42],
    [0.075, 0.56],
    [0.115, 0.72],
    [0.09, 0.8],
  ],
  coat: [
    [0.15, 0.2],
    [0.17, 0.34],
    [0.12, 0.5],
    [0.08, 0.57],
    [0.12, 0.72],
    [0.1, 0.8],
  ],
  suit: [
    [0.12, 0.08],
    [0.15, 0.3],
    [0.15, 0.5],
    [0.13, 0.62],
    [0.15, 0.74],
    [0.08, 0.82],
  ],
};

const black = matte("#17151a", { roughness: 0.45 });
const ivory = matte("#f7efe2");
const pink = matte("#efc4c0");
const shopLight = matte("#fff2cf", { emissive: "#ffe6ad", emissiveIntensity: 0.55, roughness: 1 });
const rope = matte("#b0142e");

interface Shop {
  name: string;
  x: number;
  height: number;
  walls: THREE.Material;
  /** The window frames and the door. */
  frame: THREE.Material;
  awning: THREE.Material;
  sign: { background: string; color: string };
  mannequins: [first: { color: string; garment: Garment }, second: { color: string; garment: Garment }];
}

const SHOPS: Shop[] = [
  {
    name: "ATELIER",
    x: -1.7,
    height: 2.75,
    walls: ivory,
    frame: black,
    awning: black,
    sign: { background: "#f7efe2", color: "#17151a" },
    mannequins: [
      { color: "#c21f3a", garment: "gown" },
      { color: "#17151a", garment: "coat" },
    ],
  },
  {
    name: "MAISON",
    x: 0,
    height: 3.25,
    walls: black,
    frame: brass,
    awning: ivory,
    sign: { background: "#17151a", color: "#e6bf6a" },
    mannequins: [
      { color: "#efe6d6", garment: "coat" },
      { color: "#c21f3a", garment: "suit" },
    ],
  },
  {
    name: "COUTURE",
    x: 1.7,
    height: 2.6,
    walls: pink,
    frame: black,
    awning: black,
    sign: { background: "#efc4c0", color: "#17151a" },
    mannequins: [
      { color: "#1f3f8f", garment: "suit" },
      { color: "#d9a94a", garment: "gown" },
    ],
  },
];

function addMannequin(shop: THREE.Group, color: string, garment: Garment, x: number, z: number, size: number) {
  const mannequin = addGroup(shop, x, 0.22, z);
  mannequin.scale.setScalar(size);
  add(mannequin, lathe(OUTLINES[garment], 28), matte(color, { roughness: 0.65 }), 0, 0.06, 0);
  add(mannequin, cylinder(0.03, 0.035, 0.12, 12), ivory, 0, 0.92, 0);
  add(mannequin, sphere(0.075, 18, 14), ivory, 0, 1.03, 0).scale.y = 1.25;
  add(mannequin, cylinder(0.012, 0.012, 0.2, 8), brass, 0, 0.06, 0);
  add(mannequin, cylinder(0.13, 0.13, 0.025, 24), brass, 0, 0.012, 0);
  if (garment !== "coat") return;
  // A hat goes with the coat.
  add(mannequin, cylinder(0.19, 0.19, 0.015, 28), black, 0, 1.1, 0);
  add(mannequin, cylinder(0.085, 0.09, 0.08, 20), black, 0, 1.14, 0);
}

function addShop(street: THREE.Group, { name, x, height, walls, frame, awning, sign, mannequins }: Shop) {
  const shop = addGroup(street, x);
  add(shop, box(1.64, height, 1.5, 0.02), walls, 0, height / 2 + 0.1, -0.15);
  add(shop, box(1.74, 0.12, 1.62, 0.02), brass, 0, height + 0.14, -0.15);
  add(shop, box(1.66, 0.07, 1.54, 0.01), frame, 0, 1.72, -0.13);
  const nameplate = textSign(name, 1.24, 0.24, { ...sign, font: "600 62px Georgia, serif" });
  nameplate.position.set(0, 1.93, 0.612);
  shop.add(nameplate);

  add(shop, box(1.02, 1.4, 0.05, 0.02), brass, -0.2, 0.86, 0.6);
  add(shop, box(0.94, 1.32, 0.05, 0.01), shopLight, -0.2, 0.86, 0.615).castShadow = false;
  const [first, second] = mannequins;
  addMannequin(shop, first.color, first.garment, -0.36, 0.78, 1.02);
  addMannequin(shop, second.color, second.garment, -0.02, 0.74, 0.94);
  add(shop, box(1, 0.1, 0.42, 0.01), frame, -0.2, 0.17, 0.78);

  add(shop, box(0.36, 1.18, 0.05, 0.02), frame, 0.56, 0.72, 0.61);
  add(shop, box(0.27, 0.98, 0.05, 0.01), shopLight, 0.56, 0.76, 0.625);
  add(shop, cylinder(0.012, 0.012, 0.3, 8), brass, 0.46, 0.72, 0.67);
  add(shop, box(1.56, 0.04, 0.5, 0.01), awning, 0, 1.6, 0.85).rotation.x = 0.42;
  add(shop, box(1.56, 0.1, 0.03, 0.005), awning, 0, 1.46, 1.08);

  for (const y of [2.4, 3.02]) {
    if (y - 0.05 >= height) continue;
    for (const windowX of [-0.42, 0, 0.42]) {
      add(shop, box(0.27, 0.44, 0.04, 0.01), brass, windowX, y, 0.61);
      add(shop, box(0.21, 0.38, 0.04, 0.01), lampLight, windowX, y, 0.62);
    }
  }
}

function addRedCarpet(street: THREE.Group) {
  add(street, box(0.62, 0.03, 1.5, 0.01), matte("#b0142e", { roughness: 1 }), 0.56, 0.14, 1.35);
  for (const x of [0.18, 0.94]) {
    for (const z of [1.05, 1.95]) {
      add(street, cylinder(0.022, 0.022, 0.5, 12), brass, x, 0.36, z);
      add(street, sphere(0.045, 14, 10), brass, x, 0.63, z);
      add(street, cylinder(0.08, 0.09, 0.03, 20), brass, x, 0.13, z);
    }
    const sag = tube(
      [
        [x, 0.57, 1.05],
        [x, 0.42, 1.5],
        [x, 0.57, 1.95],
      ],
      16,
      0.022,
    );
    add(street, sag, rope);
  }
}

export function createShoppingStreet(): Building {
  const group = new THREE.Group();
  const leaves = matte("#2f7d4f", { flatShading: true });
  add(group, box(5.1, 0.12, 2.3, 0.02), matte("#e9e3da"), 0, 0.06, 0.05);
  for (const shop of SHOPS) addShop(group, shop);
  addRedCarpet(group);
  for (const x of [-2.45, 2.45]) {
    add(group, box(0.3, 0.32, 0.3, 0.03), black, x, 0.28, 0.95);
    add(group, new THREE.IcosahedronGeometry(0.24, 2), leaves, x, 0.62, 0.95);
    add(group, new THREE.IcosahedronGeometry(0.16, 2), leaves, x, 0.93, 0.95);
  }
  return { group };
}
