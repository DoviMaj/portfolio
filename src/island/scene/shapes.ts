import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const FULL_TURN = Math.PI * 2;

const DEFAULT_CORNER_SHARE = 0.16;
/** Below this size nobody sees how round a corner is, and there are hundreds of them. */
const SMALL_CORNER = 0.08;
const CORNER_SEGMENTS = { small: 2, large: 4 };

export type Point = readonly [number, number, number];
export type FlatPoint = readonly [number, number];

export function matte(color: string, options: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...options });
}

export function glowing(color: string, strength = 1.2) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: strength, roughness: 1 });
}

export function add<Material extends THREE.Material>(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: Material,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh<THREE.BufferGeometry, Material> {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addGroup(parent: THREE.Object3D, x = 0, y = 0, z = 0) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

/** For each vertex of any rounded box: the corner it belongs to, and its direction from the middle of that corner. */
interface RoundedCorners {
  corners: Float32Array;
  directions: Float32Array;
}

function roundedCorners(segments: number): RoundedCorners {
  // In a box of 4 with corners of 1, the middle of each corner is at 1 or -1.
  const model = new RoundedBoxGeometry(4, 4, 4, segments, 1);
  const directions = Float32Array.from(model.getAttribute("normal").array);
  const corners = Float32Array.from(model.getAttribute("position").array, (value, index) =>
    Math.round(value - (directions[index] ?? 0)),
  );
  return { corners, directions };
}

const cornersBySegments = new Map<number, RoundedCorners>();

/** The same as three's RoundedBoxGeometry, without texture coordinates and many times faster. */
export function box(width: number, height: number, depth: number, corner?: number) {
  const smallest = Math.min(width, height, depth);
  const radius = Math.min(corner ?? smallest * DEFAULT_CORNER_SHARE, smallest / 2);
  const segments = radius < SMALL_CORNER ? CORNER_SEGMENTS.small : CORNER_SEGMENTS.large;
  const { corners, directions } = cornersBySegments.get(segments) ?? roundedCorners(segments);
  cornersBySegments.set(segments, { corners, directions });
  const toCorner = [width / 2 - radius, height / 2 - radius, depth / 2 - radius];
  const positions = corners.map((side, index) => side * (toCorner[index % 3] ?? 0) + (directions[index] ?? 0) * radius);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(directions.slice(), 3));
  return geometry;
}

export function sharpBox(width: number, height: number, depth: number) {
  return new THREE.BoxGeometry(width, height, depth);
}

export function cylinder(topRadius: number, bottomRadius: number, height: number, sides = 32) {
  return new THREE.CylinderGeometry(topRadius, bottomRadius, height, sides);
}

export function sphere(radius: number, columns = 32, rows = 16) {
  return new THREE.SphereGeometry(radius, columns, rows);
}

/** The part of a sphere between two angles, measured from its top. */
export function sphereBand(radius: number, columns: number, rows: number, from: number, to: number) {
  return new THREE.SphereGeometry(radius, columns, rows, 0, FULL_TURN, from, to - from);
}

export function pyramid(width: number, height: number, depth: number) {
  const geometry = new THREE.CylinderGeometry(0.0001, 1, 1, 4, 1);
  geometry.rotateY(Math.PI / 4);
  geometry.scale(width / Math.SQRT2, height, depth / Math.SQRT2);
  return geometry;
}

/** A roof with a triangle at the front and at the back. */
export function gable(width: number, height: number, depth: number) {
  const triangle = polygon([
    [-width / 2, 0],
    [width / 2, 0],
    [0, height],
  ]);
  const geometry = new THREE.ExtrudeGeometry(triangle, { depth, bevelEnabled: false });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

export function polygon(corners: readonly FlatPoint[]) {
  const shape = new THREE.Shape(corners.map(([x, y]) => new THREE.Vector2(x, y)));
  shape.closePath();
  return shape;
}

export function curveThrough(points: readonly Point[], isClosed = false) {
  return new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    isClosed,
  );
}

export function tube(points: readonly Point[], segments: number, radius: number, sides = 8, isClosed = false) {
  return new THREE.TubeGeometry(curveThrough(points, isClosed), segments, radius, sides, isClosed);
}

/** A tube whose thickness changes along its length: `thicknessAt` gets 0 at the start and 1 at the end. */
export function taperedTube(
  points: readonly Point[],
  segments: number,
  radius: number,
  sides: number,
  thicknessAt: (share: number) => number,
) {
  const curve = curveThrough(points);
  const geometry = new THREE.TubeGeometry(curve, segments, radius, sides);
  const position = geometry.getAttribute("position");
  const vertex = new THREE.Vector3();
  for (let ring = 0; ring <= segments; ring++) {
    const share = ring / segments;
    const center = curve.getPointAt(share);
    for (let side = 0; side <= sides; side++) {
      const index = ring * (sides + 1) + side;
      vertex.fromBufferAttribute(position, index).sub(center).multiplyScalar(thicknessAt(share)).add(center);
      position.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function surface(vertices: readonly number[], triangles: readonly number[]) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([...vertices], 3));
  geometry.setIndex([...triangles]);
  geometry.computeVertexNormals();
  return geometry;
}

export function lathe(outline: readonly FlatPoint[], columns: number) {
  return new THREE.LatheGeometry(
    outline.map(([x, y]) => new THREE.Vector2(x, y)),
    columns,
  );
}
