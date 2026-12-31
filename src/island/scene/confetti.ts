import * as THREE from "three";
import { itemAt } from "./motion";
import { add, box, FULL_TURN, matte } from "./shapes";

const PIECES = 70;
const LIFE_S = 1.9;
const GRAVITY = 9;
const GROUND_Y = 0.05;
const COLORS = ["#f2604a", "#ffc44d", "#4b6bf0", "#f58aa5", "#3fb39a"];

export function createConfetti(scene: THREE.Scene) {
  const materials = COLORS.map((color) => matte(color));
  const shape = box(0.12, 0.12, 0.04, 0.01);
  const pieces = Array.from({ length: PIECES }, (_, index) => {
    const mesh = add(scene, shape, itemAt(materials, index % materials.length));
    mesh.castShadow = false;
    mesh.visible = false;
    return { mesh, speed: new THREE.Vector3(), life: 0 };
  });
  let next = 0;

  return {
    throwAt(x: number, y: number, z: number, count: number) {
      for (let thrown = 0; thrown < count; thrown++) {
        const piece = itemAt(pieces, next);
        next = (next + 1) % PIECES;
        const angle = Math.random() * FULL_TURN;
        const [speedX, speedZ] = [1 + Math.random() * 2, 1 + Math.random() * 2];
        piece.speed.set(Math.cos(angle) * speedX, 4 + Math.random() * 3, Math.sin(angle) * speedZ);
        piece.mesh.position.set(x, y, z);
        piece.mesh.visible = true;
        piece.life = LIFE_S;
      }
    },
    animate(secondsSinceLast: number) {
      for (const piece of pieces) {
        piece.mesh.visible = piece.life > 0;
        if (!piece.mesh.visible) continue;
        piece.life -= secondsSinceLast;
        piece.speed.y -= secondsSinceLast * GRAVITY;
        piece.mesh.position.addScaledVector(piece.speed, secondsSinceLast);
        if (piece.mesh.position.y < GROUND_Y) {
          piece.mesh.position.y = GROUND_Y;
          piece.speed.set(0, 0, 0);
        }
        piece.mesh.rotation.x += secondsSinceLast * 7;
        piece.mesh.rotation.y += secondsSinceLast * 5;
        piece.mesh.scale.setScalar(Math.max(0.0001, Math.min(1, piece.life * 2)));
      }
    },
  };
}
