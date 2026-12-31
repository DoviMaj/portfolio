import * as THREE from "three";
import { createDovidHead, HAIR, SKIN } from "./dovidHead";
import { createFigure, type Figure } from "./figure";
import { keepApart, mergeFixed } from "./mergeFixed";
import { add, addGroup, box, cylinder, matte, sphere } from "./shapes";

const HEAD_SIZE = 0.235;
const SIZE = 1.35;

export interface Dovid extends Figure {
  /** The four tassels at his hips, which swing when he walks. */
  tassels: THREE.Group[];
}

function createTassel(parent: THREE.Group, x: number, z: number) {
  const thread = matte("#fbf6e8", { roughness: 0.9 });
  const tassel = addGroup(parent, x, 0.25, z * 1.12);
  add(tassel, cylinder(0.017, 0.017, 0.07, 8), thread, 0, -0.045, 0);
  add(tassel, sphere(0.021, 10, 8), thread, 0, -0.08, 0);
  [-0.022, -0.007, 0.007, 0.022].forEach((threadX, index) => {
    const string = add(tassel, cylinder(0.0062, 0.0055, 0.13, 6), thread, threadX, -0.145, ((index % 2) - 0.5) * 0.014);
    string.rotation.z = threadX * 5;
  });
  tassel.scale.y = 0.58;
  mergeFixed(tassel);
  return keepApart(tassel);
}

export function createDovid(): Dovid {
  const figure = createFigure({ clothes: "#23222a", skin: SKIN, hair: HAIR });
  const jeans = matte("#4a6ba8");
  const shoes = matte("#f4f1ea");

  figure.head.clear();
  const head = createDovidHead();
  head.scale.setScalar(HEAD_SIZE);
  head.position.y = 0.01;
  figure.head.add(head);
  mergeFixed(figure.head);

  for (const leg of figure.legs) {
    for (const part of leg.children) if (part instanceof THREE.Mesh) part.material = jeans;
    add(leg, box(0.16, 0.08, 0.24, 0.03), shoes, 0, -0.2, 0.03);
  }
  for (const arm of figure.arms) {
    // A short sleeve, with the bare arm below it.
    const [sleeve] = arm.children;
    if (sleeve) {
      sleeve.scale.y = 0.62;
      sleeve.position.y = -0.05;
    }
    add(arm, box(0.115, 0.2, 0.14), matte(SKIN), 0, -0.2, 0);
  }

  const tassels = [
    createTassel(figure.group, -0.185, 0.13),
    createTassel(figure.group, 0.185, 0.13),
    createTassel(figure.group, -0.185, -0.13),
    createTassel(figure.group, 0.185, -0.13),
  ];
  figure.group.scale.setScalar(SIZE);
  return { ...figure, tassels };
}
