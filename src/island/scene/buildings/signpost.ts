import * as THREE from "three";
import { wood } from "../materials";
import { add, box, cylinder, matte } from "../shapes";
import type { Building } from "./building";

const ARROWS = [
  { color: "#f2604a", y: 2.15, tilt: 0.06 },
  { color: "#ffc44d", y: 1.7, tilt: -0.07 },
  { color: "#4b6bf0", y: 1.25, tilt: 0.04 },
];

export function createSignpost(): Building {
  const group = new THREE.Group();
  add(group, cylinder(0.09, 0.11, 2.5), wood, 0, 1.2, 0);
  for (const { color, y, tilt } of ARROWS) {
    add(group, box(1.35, 0.34, 0.1, 0.03), matte(color), 0.42, y, 0.08).rotation.z = tilt;
    const tip = add(group, cylinder(0.24, 0.24, 0.1, 3), matte(color), 1.14, y + tilt * 0.72, 0.08);
    tip.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
  }
  return { group };
}
