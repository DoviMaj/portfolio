import * as THREE from "three";
import { createFigure } from "./figure";
import { CONTACT_X, pathZ } from "./layout";
import { damp } from "./motion";

const HOUSE_SIZE = 1.25;

/** The person at the empty lot, who asks whether to build something, and the house that then goes up. */
export function createBuilder(scene: THREE.Scene, house: THREE.Object3D) {
  const figure = createFigure({ clothes: "#ff7a4d", skin: "#8a5636", hair: "#1c1210" });
  figure.group.scale.setScalar(1.2);
  figure.group.position.set(CONTACT_X + 1.95, 0, pathZ(CONTACT_X) - 1.75);
  figure.group.rotation.y = -0.35;
  scene.add(figure.group);
  const [, wavingArm] = figure.arms;
  const headTop = new THREE.Vector3();
  let isBuilding = false;
  let built = 0;

  return {
    build() {
      isBuilding = true;
    },
    /** Where the speech bubble points to. */
    getHeadTop() {
      figure.head.getWorldPosition(headTop);
      headTop.y += 0.95;
      return headTop;
    },
    update(seconds: number, secondsSinceLast: number, isStill: boolean) {
      const goal = isBuilding ? 1 : 0;
      built = isStill ? goal : damp(built, goal, 3.2, secondsSinceLast);
      const size = Math.max(0.0001, built) * HOUSE_SIZE;
      const stretch = isBuilding ? Math.sin(built * Math.PI) * 0.25 : 0;
      house.scale.set(size, size + stretch, size);
      const isCheering = isBuilding && built < 0.97 && !isStill;
      figure.group.position.y = isCheering ? Math.abs(Math.sin(seconds * 9)) * 0.25 : 0;
      const wave = isStill ? 0 : Math.sin(seconds * 5) * 0.2;
      wavingArm.rotation.z = isBuilding ? damp(wavingArm.rotation.z, 0.1, 5, secondsSinceLast) : 2.75 + wave;
    },
  };
}
