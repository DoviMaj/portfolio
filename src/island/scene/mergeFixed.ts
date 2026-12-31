import * as THREE from "three";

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

/** How many corners of triangles a geometry draws. */
function cornerCount({ geometry }: THREE.Mesh) {
  return geometry.index?.count ?? geometry.getAttribute("position").count;
}

/** One geometry for all of them, each at its own place. */
function joinGeometries(meshes: readonly THREE.Mesh[], toRoot: THREE.Matrix4) {
  const total = meshes.reduce((sum, mesh) => sum + cornerCount(mesh), 0);
  const positions = new Float32Array(total * 3);
  const normals = new Float32Array(total * 3);
  const placement = new THREE.Matrix4();
  const turn = new THREE.Matrix3();
  const vector = new THREE.Vector3();
  let start = 0;

  for (const mesh of meshes) {
    const { index } = mesh.geometry;
    const position = mesh.geometry.getAttribute("position");
    const normal = mesh.geometry.getAttribute("normal");
    const count = cornerCount(mesh);
    placement.multiplyMatrices(toRoot, mesh.matrixWorld);
    turn.getNormalMatrix(placement);
    // A mirrored part would show its inside, so its triangles go the other way round.
    const isMirrored = placement.determinant() < 0;
    for (let corner = 0; corner < count; corner++) {
      const source = isMirrored ? corner - (corner % 3) + (2 - (corner % 3)) : corner;
      const vertex = index ? index.getX(source) : source;
      const at = (start + corner) * 3;
      vector.fromBufferAttribute(position, vertex).applyMatrix4(placement).toArray(positions, at);
      vector.fromBufferAttribute(normal, vertex).applyNormalMatrix(turn).toArray(normals, at);
    }
    start += count;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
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
      const alike = meshesByLook.get(look);
      if (alike) alike.push(item);
      else meshesByLook.set(look, [item]);
    }
    item.children.forEach(collect);
  }
  collect(root);

  for (const meshes of meshesByLook.values()) {
    const [first] = meshes;
    if (!first || meshes.length < 2) continue;
    const merged = new THREE.Mesh(joinGeometries(meshes, toRoot), first.material);
    merged.castShadow = first.castShadow;
    merged.receiveShadow = first.receiveShadow;
    root.add(merged);
    for (const mesh of meshes) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
  }
}
