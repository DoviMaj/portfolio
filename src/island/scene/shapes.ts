import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const FULL_TURN = Math.PI * 2;

const ROUND_CORNER_SEGMENTS = 4;
const DEFAULT_CORNER_SHARE = 0.16;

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

export function box(width: number, height: number, depth: number, corner?: number) {
  const radius = corner ?? Math.min(width, height, depth) * DEFAULT_CORNER_SHARE;
  return new RoundedBoxGeometry(width, height, depth, ROUND_CORNER_SEGMENTS, radius);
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
