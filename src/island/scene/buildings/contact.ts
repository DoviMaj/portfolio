import * as THREE from "three";
import { keepApart } from "../mergeFixed";
import { cream, lampLight, red, stone, wood } from "../materials";
import { add, addGroup, box, cylinder, FULL_TURN, matte, pyramid } from "../shapes";
import type { Building } from "./building";

const POSTS = 8;
const FENCE_RADIUS = 1.15;

/** An empty lot with a rope around it. The house grows on it when the visitor says yes. */
export function createLot(): Building & { house: THREE.Group } {
  const group = new THREE.Group();
  for (let post = 0; post < POSTS; post++) {
    const angle = (post / POSTS) * FULL_TURN;
    const [x, z] = [Math.sin(angle) * FENCE_RADIUS, Math.cos(angle) * FENCE_RADIUS];
    add(group, cylinder(0.035, 0.035, 0.4), wood, x, 0.15, z);
  }
  const rope = new THREE.TorusGeometry(FENCE_RADIUS, 0.018, 8, 48);
  add(group, rope, matte("#ffe9b8"), 0, 0.3, 0).rotation.x = Math.PI / 2;
  add(group, cylinder(1.1, 1.15, 0.06), matte("#d9b978", { roughness: 1 }), 0, 0.02, 0);

  const house = keepApart(addGroup(group));
  add(house, box(1.35, 1.9, 1.2, 0.05), cream, 0, 0.95, 0);
  add(house, pyramid(1.7, 0.95, 1.55), red, 0, 2.36, 0);
  add(house, box(0.34, 0.7, 0.06, 0.02), wood, 0, 0.36, 0.6);
  for (const x of [-0.42, 0.42]) add(house, box(0.26, 0.32, 0.05, 0.02), lampLight, x, 0.55, 0.6);
  for (const x of [-0.36, 0.36]) add(house, box(0.26, 0.32, 0.05, 0.02), lampLight, x, 1.35, 0.6);
  add(house, box(0.22, 0.7, 0.22, 0.03), stone, 0.42, 2.6, -0.2);
  return { group, house };
}
