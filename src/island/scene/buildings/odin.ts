import * as THREE from "three";
import { brass, gold, wood } from "../materials";
import { keepApart } from "../mergeFixed";
import { itemAt, lerp } from "../motion";
import { canvasTexture, createCanvas } from "../paint";
import {
  add,
  addGroup,
  box,
  curveThrough,
  cylinder,
  FULL_TURN,
  matte,
  polygon,
  sphere,
  surface,
  taperedTube,
  type FlatPoint,
  type Point,
} from "../shapes";
import type { Building } from "./building";

const HALF_LENGTH = 2.75;
const PLANK_ROWS = 7;
const SHIELDS = 50;
const SHIELDS_PER_SIDE = SHIELDS / 2;
const MAST_X = -0.1;
const MAST_TOP_Y = 4.82;

const darkWood = matte("#5a341c");
const oarWood = matte("#c99a62");
const planks = ["#8a5630", "#7a4a28"].map((color) => matte(color, { side: THREE.DoubleSide }));
const shieldPaint = ["#ffc44d", "#6f9bff", "#f2604a"].map((color) => matte(color, { roughness: 0.6 }));

// The hull, measured from the stern (-1) to the bow (1).
const railHeight = (along: number) => 1.12 + Math.abs(along) ** 3 * 0.95;
const keelHeight = (along: number) => 0.22 + Math.abs(along) ** 5 * 1.85;
const halfWidth = (along: number) => Math.max(0, 1 - Math.abs(along) ** 2.5) ** 0.8 * 0.86;

/** A point on the side of the hull. `depth` is 0 at the rail and 1 at the keel. */
function hullPoint(along: number, depth: number, overlap: number): Point {
  const angle = (depth * Math.PI) / 2;
  const y = railHeight(along) - (railHeight(along) - keelHeight(along)) * Math.sin(angle);
  const width = halfWidth(along);
  return [along * HALF_LENGTH, y, width * Math.max(0, Math.cos(angle)) ** 0.75 + (width > 0.02 ? overlap : 0)];
}

function addHullSide(ship: THREE.Group, side: number) {
  const segments = 64;
  for (let row = 0; row < PLANK_ROWS; row++) {
    const vertices: number[] = [];
    const triangles: number[] = [];
    for (let segment = 0; segment <= segments; segment++) {
      const along = (segment / segments) * 2 - 1;
      const top = hullPoint(along, row / PLANK_ROWS, 0);
      const bottom = hullPoint(along, Math.min(1, (row + 1.12) / PLANK_ROWS), 0.045);
      for (const [x, y, z] of [top, bottom]) vertices.push(x, y, z * side);
      if (segment === segments) continue;
      const first = segment * 2;
      triangles.push(first, first + 1, first + 2, first + 1, first + 3, first + 2);
    }
    add(ship, surface(vertices, triangles), itemAt(planks, row % planks.length));
  }
  const rail = Array.from({ length: 41 }, (_, index): Point => {
    const along = index / 20 - 1;
    return [along * HALF_LENGTH, railHeight(along) + 0.02, halfWidth(along) * side];
  });
  add(ship, new THREE.TubeGeometry(curveThrough(rail), 80, 0.05, 8), darkWood);
}

function addDeck(ship: THREE.Group) {
  const corners = Array.from({ length: 49 }, (_, index): FlatPoint => {
    const angle = (index / 48) * FULL_TURN;
    const along = Math.cos(angle) * 0.86;
    return [along * HALF_LENGTH, Math.sign(Math.sin(angle)) * halfWidth(along) * 0.93];
  });
  const deck = new THREE.ShapeGeometry(polygon(corners));
  deck.rotateX(-Math.PI / 2);
  add(ship, deck, matte("#b07a49", { side: THREE.DoubleSide }), 0, 0.92, 0);
}

function addBeams(ship: THREE.Group) {
  const beam = (points: readonly FlatPoint[], fromRadius: number, toRadius: number) =>
    taperedTube(
      points.map(([x, y]): Point => [x, y, 0]),
      90,
      1,
      12,
      (share) => lerp(fromRadius, toRadius, share),
    );
  const keel = Array.from({ length: 25 }, (_, index): FlatPoint => {
    const along = index / 12 - 1;
    return [along * HALF_LENGTH, keelHeight(along) - 0.02];
  });
  const bow: FlatPoint[] = [
    [HALF_LENGTH * 0.93, 1.55],
    [HALF_LENGTH, 2.07],
    [HALF_LENGTH + 0.16, 2.55],
    [HALF_LENGTH + 0.12, 3.02],
    [HALF_LENGTH + 0.2, 3.38],
  ];
  const curledTail: FlatPoint[] = [
    [-HALF_LENGTH * 0.93, 1.55],
    [-HALF_LENGTH, 2.07],
    [-HALF_LENGTH - 0.2, 2.6],
    [-HALF_LENGTH - 0.12, 3.12],
    [-HALF_LENGTH + 0.28, 3.36],
    [-HALF_LENGTH + 0.6, 3.12],
    [-HALF_LENGTH + 0.5, 2.82],
    [-HALF_LENGTH + 0.24, 2.86],
    [-HALF_LENGTH + 0.26, 3.04],
  ];
  add(ship, beam(keel, 0.085, 0.085), darkWood);
  add(ship, beam(bow, 0.13, 0.12), darkWood);
  add(ship, beam(curledTail, 0.13, 0.05), darkWood);
}

function addDragonHead(ship: THREE.Group) {
  const outline = new THREE.Shape();
  outline.moveTo(-0.2, -0.16);
  outline.bezierCurveTo(-0.26, 0.1, -0.2, 0.3, 0.02, 0.33);
  outline.bezierCurveTo(0.2, 0.34, 0.34, 0.25, 0.62, 0.26);
  outline.bezierCurveTo(0.74, 0.26, 0.76, 0.13, 0.68, 0.09);
  outline.lineTo(0.3, 0.05);
  outline.lineTo(0.62, -0.07);
  outline.bezierCurveTo(0.66, -0.13, 0.58, -0.17, 0.5, -0.16);
  outline.bezierCurveTo(0.3, -0.15, 0.14, -0.2, 0.08, -0.26);
  outline.closePath();
  const head = new THREE.ExtrudeGeometry(outline, {
    depth: 0.13,
    bevelSize: 0.045,
    bevelThickness: 0.06,
    bevelSegments: 4,
    curveSegments: 14,
  });
  head.translate(0, 0, -0.065);
  add(ship, head, darkWood, HALF_LENGTH + 0.2, 3.42, 0);

  const horn = matte("#f0e2c4");
  const tooth = matte("#fff8e6");
  const crest = matte("#b0142e");
  for (const side of [-1, 1]) {
    add(ship, sphere(0.05, 14, 10), gold, HALF_LENGTH + 0.3, 3.61, side * 0.12);
    const hornShape = new THREE.ConeGeometry(0.045, 0.34, 10);
    add(ship, hornShape, horn, HALF_LENGTH + 0.08, 3.84, side * 0.09).rotation.z = 0.6;
  }
  for (const x of [0.36, 0.48, 0.6]) {
    for (const z of [-0.05, 0.05]) {
      const toothShape = new THREE.ConeGeometry(0.018, 0.075, 6);
      add(ship, toothShape, tooth, HALF_LENGTH + 0.2 + x, 3.47, z).rotation.z = Math.PI;
    }
  }
  for (let spike = 0; spike < 5; spike++) {
    const x = HALF_LENGTH - (spike > 2 ? 0.02 : 0);
    add(ship, new THREE.ConeGeometry(0.05, 0.17, 4), crest, x, 3.55 - spike * 0.17, 0).rotation.z = 1.25;
  }
}

/** One shield for each merged pull request. */
function addShields(ship: THREE.Group) {
  for (let index = 0; index < SHIELDS; index++) {
    const place = index % SHIELDS_PER_SIDE;
    const isFront = index < SHIELDS_PER_SIDE;
    const side = isFront ? 1 : -1;
    const along = -0.76 + (place * 1.52) / (SHIELDS_PER_SIDE - 1);
    const slope = (halfWidth(along + 0.02) - halfWidth(along - 0.02)) / (HALF_LENGTH * 0.04);
    const z = (halfWidth(along) + 0.075 + (place % 2) * 0.022) * side;
    const shield = addGroup(ship, along * HALF_LENGTH, railHeight(along) - 0.03, z);
    shield.rotation.y = (isFront ? 0 : Math.PI) - Math.atan(slope) * side;
    const paint = itemAt(shieldPaint, (index * 7 + (isFront ? 0 : 1)) % shieldPaint.length);
    add(shield, cylinder(0.165, 0.165, 0.035, 28), paint).rotation.x = Math.PI / 2;
    add(shield, new THREE.TorusGeometry(0.165, 0.014, 8, 28), brass, 0, 0, 0.012);
    add(shield, sphere(0.045, 14, 10), brass, 0, 0, 0.022);
  }
}

function addOarsAndRollers(ship: THREE.Group) {
  for (const along of [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5]) {
    const x = along * HALF_LENGTH;
    add(ship, cylinder(0.024, 0.024, 2.1, 10), oarWood, x, 0.66, halfWidth(along) + 0.52).rotation.x = 1.02;
    add(ship, box(0.15, 0.5, 0.03, 0.01), oarWood, x, 0.2, halfWidth(along) + 1.28).rotation.x = 1.02;
  }
  for (const x of [-1.5, 0, 1.5]) {
    add(ship, cylinder(0.13, 0.13, 2.3, 18), wood, x, 0.02, 0).rotation.x = Math.PI / 2;
  }
  for (const x of [-0.95, 0.95]) add(ship, cylinder(0.05, 0.05, 1, 10), wood, x, 0.42, 0.86).rotation.x = -0.5;
}

function stripedCloth() {
  const stripes = 9;
  const { canvas, brush } = createCanvas(512, 64);
  for (let stripe = 0; stripe < stripes; stripe++) {
    brush.fillStyle = stripe % 2 ? "#f6ead0" : "#b52a2a";
    brush.fillRect((stripe * canvas.width) / stripes, 0, canvas.width / stripes + 1, canvas.height);
  }
  return canvasTexture(canvas);
}

function addSail(ship: THREE.Group) {
  const rig = addGroup(ship, MAST_X, 0, 0.05);
  rig.rotation.y = 0.32;
  add(rig, cylinder(0.05, 0.05, 3.1, 14), darkWood, 0, 4.55, 0.06).rotation.z = Math.PI / 2;
  const [width, height] = [2.9, 2.35];
  const cloth = new THREE.PlaneGeometry(width, height, 30, 24);
  const position = cloth.getAttribute("position");
  for (let index = 0; index < position.count; index++) {
    const x = position.getX(index);
    const y = position.getY(index);
    const across = (x / width) * 2;
    const upwards = (y / height) * 2;
    const belly = 1 - across * across;
    position.setXYZ(
      index,
      x * (1 - (1 - upwards * upwards) * 0.05),
      y + (upwards < -0.9 ? belly * 0.14 : 0),
      belly * 0.62 * (1 - upwards * upwards * 0.75),
    );
  }
  cloth.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ map: stripedCloth(), side: THREE.DoubleSide, roughness: 1 });
  add(rig, cloth, material, 0, 3.36, 0.06);
}

function addMast(ship: THREE.Group) {
  add(ship, cylinder(0.065, 0.09, 4.1, 16), darkWood, MAST_X, 2.85, 0);
  add(ship, sphere(0.1, 16, 12), gold, MAST_X, 4.94, 0);
  const rope = matte("#d8c08e");
  const mastTop = new THREE.Vector3(MAST_X, MAST_TOP_Y, 0);
  for (const end of [new THREE.Vector3(HALF_LENGTH + 0.12, 3, 0), new THREE.Vector3(-HALF_LENGTH - 0.1, 3.1, 0)]) {
    const line = add(ship, cylinder(0.012, 0.012, mastTop.distanceTo(end), 6), rope);
    line.position.lerpVectors(mastTop, end, 0.5);
    line.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP, end.clone().sub(mastTop).normalize());
  }
  const pennant = keepApart(addGroup(ship, MAST_X, 4.78, 0));
  const triangle = polygon([
    [0, 0.12],
    [-0.75, 0],
    [0, -0.12],
  ]);
  add(pennant, new THREE.ShapeGeometry(triangle), matte("#ffc44d", { side: THREE.DoubleSide }), -0.05, 0, 0);
  return pennant;
}

export function createShip(): Building {
  const group = new THREE.Group();
  const ship = addGroup(group, 0, 0.12, 0);
  addHullSide(ship, 1);
  addHullSide(ship, -1);
  addDeck(ship);
  addBeams(ship);
  addDragonHead(ship);
  addShields(ship);
  addOarsAndRollers(ship);
  addSail(ship);
  const pennant = addMast(ship);
  return {
    group,
    animate(seconds) {
      pennant.rotation.y = Math.sin(seconds * 3) * 0.16;
    },
  };
}
