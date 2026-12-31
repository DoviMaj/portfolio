import * as THREE from "three";
import {
  CONTACT_ISLAND,
  EAST_END,
  isOnLand,
  MAIN_ISLAND,
  pathZ,
  PIER_LENGTH,
  RIVER,
  STOP_XS,
  type Obstacle,
  wouldCoverHidden,
} from "./layout";
import { wood } from "./materials";
import { mergeFixed } from "./mergeFixed";
import { itemAt, lerp, seededRandom } from "./motion";
import { add, addGroup, box, cylinder, matte, surface } from "./shapes";

const TREE_ATTEMPTS = 760;
const FLOWER_ATTEMPTS = 230;
const HILLS = 11;
const CLOUDS = 12;
const STARS = 420;
const CLOUD_END_X = 135;
const CLOUD_START_X = 12;
const PATH_STEP = 0.12;
/** Trees and flowers are joined per piece of land, so that pieces out of sight cost nothing. */
const PIECE_WIDTH = 12;

interface LandPlan {
  west: number;
  east: number;
  back: number;
  front: number;
  /** How much of the length the round ends take, from 0 to 1. */
  roundEnds: number;
}

function addLand(scene: THREE.Scene, plan: LandPlan, border: number, y: number, material: THREE.Material) {
  const corners = 600;
  const { west, east, back, front, roundEnds } = plan;
  const waves = (corner: number, phase: number) =>
    Math.sin(corner * 0.16 + phase) * 1.1 + Math.sin(corner * 0.43 + phase * 2) * 0.4;
  // The outline is drawn standing up and laid down after, so its y points away from the visitor.
  const frontEdge: THREE.Vector2[] = [];
  const backEdge: THREE.Vector2[] = [];
  for (let corner = 0; corner <= corners; corner++) {
    const x = lerp(west - border, east + border, corner / corners);
    const intoRoundEnd = Math.max(0, Math.abs(corner / corners - 0.5) * 2 - (1 - roundEnds)) / roundEnds;
    const width = Math.sqrt(Math.max(0, 1 - intoRoundEnd ** 2));
    frontEdge.push(new THREE.Vector2(x, -width * (front + border + waves(corner, 1))));
    backEdge.push(new THREE.Vector2(x, width * (back + border + waves(corner, 4))));
  }
  const outline = new THREE.Shape([...frontEdge, ...backEdge.reverse()]);
  const geometry = new THREE.ExtrudeGeometry(outline, { depth: 0.5, bevelEnabled: false });
  geometry.rotateX(-Math.PI / 2);
  add(scene, geometry, material, 0, y - 0.5, 0).castShadow = false;
}

function addPath(scene: THREE.Scene, fromX: number, toX: number) {
  const vertices: number[] = [];
  const triangles: number[] = [];
  const steps = Math.floor((toX - fromX) / PATH_STEP);
  for (let step = 0; step <= steps; step++) {
    const x = fromX + step * PATH_STEP;
    const z = pathZ(x);
    const slope = (pathZ(x + 0.05) - pathZ(x - 0.05)) / 0.1;
    const halfWidth = (0.86 + Math.sin(x * 0.9) * 0.06) / Math.hypot(1, slope);
    vertices.push(x + slope * halfWidth, 0.015, z - halfWidth, x - slope * halfWidth, 0.015, z + halfWidth);
    if (step === 0) continue;
    const right = step * 2;
    triangles.push(right - 2, right - 1, right, right - 1, right + 1, right);
  }
  const sand = matte("#f0d9a4", { roughness: 1, side: THREE.DoubleSide });
  add(scene, surface(vertices, triangles), sand).castShadow = false;
}

function addPiers(scene: THREE.Scene) {
  const pierStarts = [RIVER.west - PIER_LENGTH, RIVER.east];
  for (const start of pierStarts) {
    const pier = addGroup(scene, 0, 0, pathZ(start));
    for (let x = start; x < start + PIER_LENGTH; x += 0.36) add(pier, box(0.31, 0.09, 1.7, 0.02), wood, x, 0.07, 0);
    for (const x of [start + 0.3, start + PIER_LENGTH - 0.3]) {
      for (const z of [-0.8, 0.8]) add(pier, cylinder(0.08, 0.08, 1.3), wood, x, -0.2, z);
    }
    mergeFixed(pier);
  }
}

function addGround(scene: THREE.Scene) {
  const sand = matte("#ecd29a", { roughness: 1 });
  const grass = matte("#63ad5c", { roughness: 1 });
  for (const plan of [MAIN_ISLAND, CONTACT_ISLAND]) {
    addLand(scene, plan, 1.4, -0.16, sand);
    addLand(scene, plan, 0, 0, grass);
  }
  const water = matte("#2a8291", { roughness: 0.35, metalness: 0.1 });
  const sea = add(scene, new THREE.PlaneGeometry(400, 200), water, 40, -0.42, 0);
  sea.rotation.x = -Math.PI / 2;
  sea.castShadow = false;
  sea.receiveShadow = false;
  addPath(scene, -5, RIVER.west - 4.5);
  addPath(scene, 100, EAST_END - 3);
  addPiers(scene);
}

/** Groups by place along the path. Each becomes a few merged meshes. */
function createPieces(scene: THREE.Scene) {
  const pieces = new Map<number, THREE.Group>();
  return {
    at(x: number) {
      const index = Math.floor(x / PIECE_WIDTH);
      const piece = pieces.get(index) ?? addGroup(scene);
      pieces.set(index, piece);
      return piece;
    },
    merge: () => pieces.forEach(mergeFixed),
  };
}

function addTrees(scene: THREE.Scene, random: () => number): Obstacle[] {
  const pieces = createPieces(scene);
  const leaves = ["#2f7d4f", "#3f9457", "#e9a13b", "#246b4a"].map((color) =>
    matte(color, { flatShading: true, roughness: 1 }),
  );
  const trunks: Obstacle[] = [];

  const isFreeForTree = (x: number, z: number, fromPath: number) => {
    const toNearestStop = Math.min(...STOP_XS.map((stopX) => Math.abs(stopX - x)));
    const toPath = Math.min(...[-1.6, -0.8, 0, 0.8, 1.6].map((offset) => Math.abs(z - pathZ(x + offset))));
    if (!isOnLand(x, z, 0.6) || wouldCoverHidden(x, z) || toPath < 1.5) return false;
    const isAtBuilding = toNearestStop < 4.2 && fromPath > -6.4 && fromPath < 2;
    const isInFrontOfBuilding = fromPath > 3 && toNearestStop < 3.6;
    // Fewer trees between the visitor and the path.
    return !isAtBuilding && !isInFrontOfBuilding && !(fromPath > 3 && random() < 0.55);
  };

  for (let attempt = 0; attempt < TREE_ATTEMPTS; attempt++) {
    const x = lerp(-7.5, EAST_END - 1.5, random());
    const fromPath = random() < 0.84 ? -3.6 - random() * 13 : 4.6 + random() * 4.5;
    const z = fromPath + pathZ(x);
    if (!isFreeForTree(x, z, fromPath)) continue;

    const tree = addGroup(pieces.at(x), x, 0, z);
    const size = (fromPath > 3 ? 0.5 : 0.85) + random() * 0.7;
    tree.scale.setScalar(size);
    const leaf = itemAt(leaves, Math.floor(random() * leaves.length));
    add(tree, cylinder(0.07, 0.1, 0.5, 7), wood, 0, 0.22, 0);
    if (random() > 0.45) {
      for (let layer = 0; layer < 3; layer++) {
        add(tree, new THREE.ConeGeometry(0.62 - layer * 0.14, 0.75, 8), leaf, 0, 0.72 + layer * 0.45, 0);
      }
    } else {
      add(tree, new THREE.IcosahedronGeometry(0.58, 1), leaf, 0, 1.02, 0);
      add(tree, new THREE.IcosahedronGeometry(0.38, 1), leaf, 0.32, 0.78, 0.14);
    }
    trunks.push({ x, z, radius: size * 0.35 });
  }
  pieces.merge();
  return trunks;
}

function addFlowers(scene: THREE.Scene, random: () => number) {
  const pieces = createPieces(scene);
  const petals = ["#fff", "#ffc44d", "#f58aa5"].map((color) => matte(color));
  for (let attempt = 0; attempt < FLOWER_ATTEMPTS; attempt++) {
    const x = lerp(-7, EAST_END - 2, random());
    const z = pathZ(x) - 5 + random() * 13;
    if (Math.abs(z - pathZ(x)) < 1.3 || !isOnLand(x, z, 0.8)) continue;
    const flower = new THREE.IcosahedronGeometry(0.07 + random() * 0.05, 0);
    add(pieces.at(x), flower, itemAt(petals, attempt % petals.length), x, 0.09, z).castShadow = false;
  }
  pieces.merge();
}

function addHills(scene: THREE.Scene, random: () => number) {
  const hills = addGroup(scene);
  const material = matte("#2d6b57", { roughness: 1 });
  for (let hill = 0; hill < HILLS; hill++) {
    const shape = new THREE.SphereGeometry(6 + random() * 5, 32, 16);
    add(hills, shape, material, hill * 13 - 10, -4.5 + random() * 1.2, -34 - random() * 8).castShadow = false;
  }
  mergeFixed(hills);
}

function addClouds(scene: THREE.Scene) {
  const material = matte("#ffffff", { roughness: 1, fog: false });
  return Array.from({ length: CLOUDS }, (_, index) => {
    const cloud = addGroup(scene, index * 9.5 + 9, 5 + (index % 3) * 0.9, -19 - (index % 4) * 2);
    cloud.scale.setScalar(0.9 + (index % 3) * 0.35);
    [
      { x: 0, y: 0, radius: 0.6 },
      { x: 0.66, y: -0.07, radius: 0.46 },
      { x: -0.64, y: -0.1, radius: 0.42 },
      { x: 0.16, y: 0.28, radius: 0.42 },
    ].forEach(({ x, y, radius }) => {
      add(cloud, new THREE.IcosahedronGeometry(radius, 3), material, x, y, 0).castShadow = false;
    });
    mergeFixed(cloud);
    return cloud;
  });
}

function addStars(scene: THREE.Scene, random: () => number) {
  const places: number[] = [];
  for (let star = 0; star < STARS; star++) places.push(random() * 190 - 45, 4 + random() * 26, -50);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(places, 3));
  const look = { color: "#fff3c9", size: 0.16, transparent: true, opacity: 0.8, fog: false };
  scene.add(new THREE.Points(geometry, new THREE.PointsMaterial(look)));
}

export function addNature(scene: THREE.Scene) {
  const random = seededRandom(77);
  addGround(scene);
  const trunks = addTrees(scene, random);
  addFlowers(scene, random);
  addHills(scene, random);
  const clouds = addClouds(scene);
  addStars(scene, random);
  return {
    obstacles: trunks,
    animate(secondsSinceLast: number) {
      clouds.forEach((cloud, index) => {
        cloud.position.x += secondsSinceLast * (0.12 + (index % 3) * 0.05);
        if (cloud.position.x > CLOUD_END_X) cloud.position.x = CLOUD_START_X;
      });
    },
  };
}
