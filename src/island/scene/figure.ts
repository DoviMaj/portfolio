import * as THREE from "three";
import { itemAt } from "./motion";
import { add, addGroup, box, matte } from "./shapes";

export interface FigureColors {
  clothes: string;
  skin: string;
  hair: string;
}

export interface Figure {
  group: THREE.Group;
  head: THREE.Group;
  legs: [left: THREE.Group, right: THREE.Group];
  arms: [left: THREE.Group, right: THREE.Group];
}

/** The people an agent is drawn as, here and on the screens. */
export const AGENT_COLORS: readonly FigureColors[] = [
  { clothes: "#6C4FD0", skin: "#F2BE94", hair: "#6B2F14" },
  { clothes: "#1FA588", skin: "#8A5636", hair: "#14100E" },
  { clothes: "#2F6FEB", skin: "#F6CFAE", hair: "#C93F15" },
  { clothes: "#C0476A", skin: "#C98B5E", hair: "#2A1A10" },
];

export function createFigure(colors: FigureColors): Figure {
  const group = new THREE.Group();
  const clothes = matte(colors.clothes);
  const skin = matte(colors.skin);
  const hair = matte(colors.hair);
  const dark = matte("#1a1620");

  const createLeg = (x: number) => {
    const leg = addGroup(group, x, 0.24, 0);
    add(leg, box(0.15, 0.26, 0.17), dark, 0, -0.11, 0);
    return leg;
  };
  const createArm = (x: number) => {
    const arm = addGroup(group, x, 0.53, 0);
    add(arm, box(0.13, 0.32, 0.16), clothes, 0, -0.12, 0);
    add(arm, box(0.12, 0.1, 0.14), skin, 0, -0.31, 0);
    return arm;
  };

  add(group, box(0.46, 0.36, 0.3, 0.07), clothes, 0, 0.4, 0);
  const head = addGroup(group, 0, 0.58, 0);
  add(head, box(0.52, 0.46, 0.46, 0.08), skin, 0, 0.24, 0);
  add(head, box(0.57, 0.2, 0.51, 0.07), hair, 0, 0.45, -0.01);
  add(head, box(0.57, 0.36, 0.2, 0.07), hair, 0, 0.3, -0.17);
  for (const x of [-0.11, 0.11]) add(head, box(0.06, 0.1, 0.03, 0.012), dark, x, 0.22, 0.23);

  return { group, head, legs: [createLeg(-0.11), createLeg(0.11)], arms: [createArm(-0.29), createArm(0.29)] };
}

export function agentFigure(index: number) {
  return createFigure(itemAt(AGENT_COLORS, index));
}

/** `swing` from -1 to 1: which leg is in front. The arms go the other way. */
export function swingLimbs(figure: Figure, swing: number, legAngle: number, armAngle: number) {
  figure.legs[0].rotation.x = swing * legAngle;
  figure.legs[1].rotation.x = -swing * legAngle;
  figure.arms[0].rotation.x = -swing * armAngle;
  figure.arms[1].rotation.x = swing * armAngle;
}
