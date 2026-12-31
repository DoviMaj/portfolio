import type * as THREE from "three";
import { createFigure, swingLimbs } from "./figure";
import { pathZ, STOP_XS } from "./layout";
import { damp } from "./motion";

const STROLL = 1.9;
const SPEED = 0.8;
const COLORS = [
  { clothes: "#a884f0", skin: "#f2be94", hair: "#6b2f14" },
  { clothes: "#3fb39a", skin: "#8a5636", hair: "#14100e" },
  { clothes: "#4b6bf0", skin: "#f6cfae", hair: "#c93f15" },
  { clothes: "#f58aa5", skin: "#c98b5e", hair: "#22335e" },
  { clothes: "#ff9350", skin: "#6e4128", hair: "#120c09" },
  { clothes: "#f2604a", skin: "#f2be94", hair: "#3a2418" },
];

/** People who stroll up and down the path, one at each project. */
export function createVillagers(scene: THREE.Scene) {
  const villagers = COLORS.map((colors, index) => {
    const figure = createFigure(colors);
    const homeX = (STOP_XS[index + 1] ?? 0) + 2.6;
    figure.group.scale.setScalar(1.05);
    figure.group.position.set(homeX, 0, pathZ(homeX) - 0.5);
    scene.add(figure.group);
    return { figure, homeX, direction: index % 2 ? 1 : -1 };
  });
  return {
    animate(seconds: number, secondsSinceLast: number) {
      for (const villager of villagers) {
        const { figure, homeX } = villager;
        const { position, rotation } = figure.group;
        position.x += villager.direction * secondsSinceLast * SPEED;
        if (Math.abs(position.x - homeX) > STROLL) villager.direction = position.x > homeX ? -1 : 1;
        position.z = pathZ(position.x) - 0.5;
        rotation.y = damp(rotation.y, villager.direction * 1.4, 6, secondsSinceLast);
        const swing = Math.sin((seconds * 0.8 + homeX) * 9);
        swingLimbs(figure, swing, 0.6, 0.5);
        position.y = Math.abs(swing) * 0.03;
      }
    },
  };
}
