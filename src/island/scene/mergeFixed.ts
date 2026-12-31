import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** Marks something that moves by itself, so that mergeFixed leaves it alone. */
export function keepApart<Item extends THREE.Object3D>(item: Item): Item {
  item.userData.isApart = true;
  return item;
}

function lookOf(mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>) {
  const { color, emissive, emissiveIntensity, roughness, metalness, side, flatShading, fog } = mesh.material;
  const look = [color.getHex(), emissive.getHex(), emissiveIntensity, roughness, metalness, side, flatShading, fog];
  return [...look, mesh.castShadow, mesh.receiveShadow].join();
}

function canMerge(item: THREE.Object3D): item is THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> {
  if (!(item instanceof THREE.Mesh) || item instanceof THREE.InstancedMesh) return false;
  const material: unknown = item.material;
  return (
    material instanceof THREE.MeshStandardMaterial &&
    !material.map &&
    !material.transparent &&
    !material.vertexColors &&
    item.children.length === 0
  );
}

function turnTrianglesAround(geometry: THREE.BufferGeometry) {
  for (const attribute of Object.values(geometry.attributes)) {
    const second = new THREE.Vector3();
    const third = new THREE.Vector3();
    for (let corner = 0; corner < attribute.count; corner += 3) {
      second.fromBufferAttribute(attribute, corner + 1);
      third.fromBufferAttribute(attribute, corner + 2);
      attribute.setXYZ(corner + 1, third.x, third.y, third.z);
      attribute.setXYZ(corner + 2, second.x, second.y, second.z);
    }
  }
}

function bakedGeometry(mesh: THREE.Mesh, toRoot: THREE.Matrix4) {
  const source = mesh.geometry;
  const geometry = source.index ? source.toNonIndexed() : source.clone();
  for (const name of Object.keys(geometry.attributes)) {
    if (name !== "position" && name !== "normal") geometry.deleteAttribute(name);
  }
  geometry.clearGroups();
  const placement = new THREE.Matrix4().multiplyMatrices(toRoot, mesh.matrixWorld);
  geometry.applyMatrix4(placement);
  // A mirrored part would show its inside.
  if (placement.determinant() < 0) turnTrianglesAround(geometry);
  return geometry;
}

/**
 * Joins everything in a group that looks the same and never moves into one mesh. The graphics card then gets a few big
 * drawings instead of hundreds of small ones, which is what makes the island run smoothly on a phone.
 */
export function mergeFixed(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const meshesByLook = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[]>();

  function collect(item: THREE.Object3D) {
    if (item !== root && item.userData.isApart) return;
    if (canMerge(item)) {
      const look = lookOf(item);
      meshesByLook.set(look, [...(meshesByLook.get(look) ?? []), item]);
    }
    item.children.forEach(collect);
  }
  collect(root);

  for (const meshes of meshesByLook.values()) {
    const [first] = meshes;
    if (!first || meshes.length < 2) continue;
    const merged = new THREE.Mesh(
      mergeGeometries(meshes.map((mesh) => bakedGeometry(mesh, toRoot))),
      first.material,
    );
    merged.castShadow = first.castShadow;
    merged.receiveShadow = first.receiveShadow;
    root.add(merged);
    for (const mesh of meshes) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
  }
}
