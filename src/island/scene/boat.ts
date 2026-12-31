import * as THREE from "three";
import type { Dovid } from "./dovid";
import { BOAT_PIER, pathZ, RIVER } from "./layout";
import { wood } from "./materials";
import { mergeFixed } from "./mergeFixed";
import { clamp, lerp, smoothstep } from "./motion";
import { add, addGroup, box, curveThrough, cylinder, FULL_TURN, matte, polygon, surface, type FlatPoint, type Point } from "./shapes";

const HALF_LENGTH = 1.95;
const HALF_WIDTH = 0.62;
const RIPPLES = 5;
const RIPPLE_EVERY_S = 0.45;

const boatWidth = (along: number) => HALF_WIDTH * Math.max(0, 1 - Math.abs(along) ** 2.4) ** 0.75;
const boatRise = (along: number) => Math.abs(along) ** 3.2 * 0.3;

function createHull() {
  const [columns, rows] = [40, 14];
  const vertices: number[] = [];
  const triangles: number[] = [];
  for (let column = 0; column <= columns; column++) {
    const along = (column / columns) * 2 - 1;
    for (let row = 0; row <= rows; row++) {
      const angle = (row / rows) * Math.PI;
      const depth = Math.sin(angle) * 0.46 * (1 - Math.abs(along) ** 4 * 0.65);
      vertices.push(along * HALF_LENGTH, boatRise(along) - depth, Math.cos(angle) * boatWidth(along));
      if (column === columns || row === rows) continue;
      const corner = column * (rows + 1) + row;
      const across = corner + rows + 1;
      triangles.push(corner, corner + 1, across, corner + 1, across + 1, across);
    }
  }
  return surface(vertices, triangles);
}

function createCanoe(scene: THREE.Scene) {
  const canoe = addGroup(scene);
  add(canoe, createHull(), matte("#e4482f", { side: THREE.DoubleSide, roughness: 0.55 }));
  for (const side of [-1, 1]) {
    const rim = Array.from({ length: 31 }, (_, index): Point => {
      const along = index / 15 - 1;
      return [along * HALF_LENGTH, boatRise(along) + 0.02, side * boatWidth(along)];
    });
    add(canoe, new THREE.TubeGeometry(curveThrough(rim), 60, 0.045, 8), matte("#fff0d0"));
  }
  const floorCorners = Array.from({ length: 41 }, (_, index): FlatPoint => {
    const angle = (index / 40) * FULL_TURN;
    const along = Math.cos(angle) * 0.86;
    const width = 0.56 * Math.max(0, 1 - (Math.abs(along) / 0.86) ** 2.2) ** 0.7;
    return [along * HALF_LENGTH, Math.sign(Math.sin(angle)) * width];
  });
  const floor = new THREE.ShapeGeometry(polygon(floorCorners));
  floor.rotateX(-Math.PI / 2);
  add(canoe, floor, matte("#a86b42"), 0, -0.13, 0);
  for (const x of [-0.75, 0.85]) add(canoe, box(0.2, 0.06, 1.05, 0.02), wood, x, -0.03, 0);
  mergeFixed(canoe);
  return canoe;
}

function createPaddle(dovid: Dovid) {
  const paddle = addGroup(dovid.group);
  paddle.visible = false;
  add(paddle, cylinder(0.022, 0.022, 1.1, 12), wood);
  add(paddle, cylinder(0.05, 0.05, 0.06, 12), wood, 0, 0.55, 0);
  add(paddle, box(0.17, 0.36, 0.04, 0.02), matte("#ffc44d"), 0, -0.66, 0);
  return paddle;
}

function createRipples(scene: THREE.Scene) {
  return Array.from({ length: RIPPLES }, () => {
    const water = new THREE.MeshBasicMaterial({ color: "#dff4f5", transparent: true, opacity: 0, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40), water);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -0.4;
    scene.add(mesh);
    return { mesh, life: 0 };
  });
}

/** The canoe that takes him over the river. It waits at the bank he left it at. */
export function createBoat(scene: THREE.Scene, dovid: Dovid) {
  const canoe = createCanoe(scene);
  const paddle = createPaddle(dovid);
  const ripples = createRipples(scene);
  let direction = 1;
  let nextRippleIn = 0;

  function putAway() {
    paddle.visible = false;
    for (const arm of dovid.arms) arm.rotation.z = 0;
  }

  function leaveRipple(x: number, z: number, secondsSinceLast: number) {
    nextRippleIn -= secondsSinceLast;
    const isMoving = x > BOAT_PIER.west && x < BOAT_PIER.east;
    if (nextRippleIn >= 0 || !isMoving) return;
    nextRippleIn = RIPPLE_EVERY_S;
    const ripple = ripples.find(({ life }) => life <= 0);
    if (!ripple) return;
    ripple.life = 1;
    ripple.mesh.position.x = x - direction;
    ripple.mesh.position.z = z + 0.75;
  }

  return {
    putAway,

    /** Sits him down and lets him paddle. Gives the way he faces. */
    paddle(x: number, z: number, speedX: number, seconds: number, secondsSinceLast: number) {
      if (Math.abs(speedX) > 0.3) direction = Math.sign(speedX);
      const stroke = seconds * 3.4;
      const paddleSide = -direction;
      const lift = Math.max(0, -Math.cos(stroke));
      const reach = Math.sin(stroke);
      const bob = Math.sin(seconds * 2.1) * 0.035;
      const boatX = clamp(x, BOAT_PIER.west, BOAT_PIER.east);
      const seated = smoothstep(Math.min(x - RIVER.west, RIVER.east - x), 0, 1.3);
      const hop = Math.sin(seated * Math.PI) * 0.28;
      dovid.group.position.set(lerp(x, boatX - direction * 0.25, seated), lerp(0.1, -0.74 + bob, seated) + hop, z);
      for (const leg of dovid.legs) leg.rotation.x = seated * -1.45;
      dovid.arms[0].rotation.set(-1.15 + reach * 0.4, 0, paddleSide * (paddleSide > 0 ? 0.75 : 0.5) * seated);
      dovid.arms[1].rotation.set(-1.15 - reach * 0.2, 0, paddleSide * (paddleSide > 0 ? 0.5 : 0.75) * seated);
      paddle.visible = seated > 0.8;
      paddle.position.set(paddleSide * (0.64 + lift * 0.05), 0.66 + lift * 0.2, 0.3);
      paddle.rotation.set(reach * 0.5, 0, paddleSide * (0.2 + lift * 0.16));
      leaveRipple(x, z, secondsSinceLast);
      return (direction * Math.PI) / 2;
    },

    float(walkerX: number, seconds: number, secondsSinceLast: number, isStill: boolean) {
      const nearestPier = walkerX < RIVER.middle ? BOAT_PIER.west : BOAT_PIER.east;
      const isAboard = walkerX > RIVER.west && walkerX < RIVER.east;
      const x = isAboard ? clamp(walkerX, BOAT_PIER.west, BOAT_PIER.east) : nearestPier;
      const wave = isStill ? 0 : 1;
      canoe.position.set(x, -0.2 + wave * Math.sin(seconds * 2.1) * 0.035, pathZ(RIVER.west) + 0.1);
      canoe.rotation.x = wave * Math.sin(seconds * 1.3) * 0.05;
      canoe.rotation.z = wave * Math.sin(seconds * 1.7) * 0.03;
      for (const ripple of ripples) {
        ripple.life = Math.max(0, ripple.life - secondsSinceLast * 0.6);
        ripple.mesh.scale.setScalar(0.3 + (1 - ripple.life) * 1.9);
        ripple.mesh.material.opacity = ripple.life * 0.5;
      }
    },
  };
}
