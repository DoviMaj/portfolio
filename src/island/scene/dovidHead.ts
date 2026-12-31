import * as THREE from "three";
import { clamp, itemAt, lerp, seededRandom, smoothstep } from "./motion";
import {
  add,
  addGroup,
  FULL_TURN,
  glowing,
  matte,
  sphere,
  sphereBand,
  taperedTube,
  tube,
  type Point,
} from "./shapes";

export const SKIN = "#e8b190";
export const HAIR = "#231713";
const BEARD = "#4b3127";
const GLASSES = "#5a1c22";

const HEAD_CENTER_Y = 1.12;
const EYE_XS = [-0.47, 0.47] as const;

/** A block with round corners. Its hair and beard are coloured and raised on the same surface as the face. */
function createSkull() {
  const width = 2.2;
  const height = 2.52;
  const depth = 2.14;
  const cornerRadius = 0.74;
  const segments = 40;
  const geometry = new THREE.BoxGeometry(width, height, depth, segments, segments, segments);
  const position = geometry.getAttribute("position");
  const random = seededRandom(5);
  const skin = new THREE.Color(SKIN);
  const cheek = new THREE.Color("#e08f78");
  const scalp = new THREE.Color("#0f0907");
  const beard = new THREE.Color(BEARD);
  const color = new THREE.Color();
  const vertex = new THREE.Vector3();
  const core = new THREE.Vector3();
  const colors: number[] = [];
  const curlSpots: number[] = [];

  for (let index = 0; index < position.count; index++) {
    vertex.fromBufferAttribute(position, index);
    core.set(
      clamp(vertex.x, -width / 2 + cornerRadius, width / 2 - cornerRadius),
      clamp(vertex.y, -height / 2 + cornerRadius, height / 2 - cornerRadius),
      clamp(vertex.z, -depth / 2 + cornerRadius, depth / 2 - cornerRadius),
    );
    const outwards = vertex.clone().sub(core).normalize();
    vertex.copy(core).addScaledVector(outwards, cornerRadius);

    const y = vertex.y + HEAD_CENTER_Y;
    // 0 is the front of the face, 90 an ear, 180 the back of the head.
    const angle = THREE.MathUtils.radToDeg(Math.abs(Math.atan2(vertex.x, vertex.z)));
    const hairAmount = smoothstep(y, hairLine(angle) - 0.035, hairLine(angle) + 0.035);
    const beardAmount = smoothstep(beardLine(angle) - y, -0.05, 0.05) * (1 - hairAmount);
    const speckle = (random() - 0.5) * 0.16;
    const cheekDistance = ((Math.abs(vertex.x) - 0.74) / 0.24) ** 2 + ((y - 0.93) / 0.15) ** 2;
    const cheekAmount = vertex.z > 0 ? 0.42 * Math.exp(-cheekDistance) : 0;

    color.copy(skin).lerp(cheek, cheekAmount);
    color.lerp(beard, beardAmount * clamp(0.86 + speckle, 0, 1));
    color.lerp(scalp, hairAmount * clamp(0.97 + speckle * 0.45, 0, 1));
    colors.push(color.r, color.g, color.b);

    const wave =
      Math.sin(vertex.x * 7.5 + Math.sin(vertex.z * 4.2) * 1.4) * 0.5 + Math.sin(vertex.z * 8.5 + vertex.x * 3.1) * 0.5;
    const quiff = smoothstep(vertex.z, 0.1, 0.9) * 0.12 * (1 - smoothstep(Math.abs(vertex.x), 0.3, 0.85));
    vertex.addScaledVector(outwards, hairAmount * 0.05 + beardAmount * 0.035);
    vertex.y += hairAmount * smoothstep(y, 1.78, 2.34) * (0.03 + quiff + wave * 0.012);
    if (hairAmount > 0.75 && vertex.y + HEAD_CENTER_Y > 2.04) curlSpots.push(index);

    const jaw = 1 - smoothstep(0.85 - y, 0, 1.05) * 0.17;
    vertex.x *= jaw * (1 + smoothstep(y, 0.9, 1.7) * 0.02);
    if (vertex.z >= 0) vertex.z *= 1 - smoothstep(0.6 - y, 0, 0.7) * 0.03;
    position.setXYZ(index, vertex.x, vertex.y, vertex.z);
  }

  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return { geometry, curlSpots };
}

function hairLine(angle: number) {
  if (angle < 38) return 2.06;
  if (angle < 62) return lerp(2.06, 1.62, smoothstep(angle, 38, 62));
  if (angle < 88) return lerp(1.62, 1.5, smoothstep(angle, 62, 88));
  return lerp(1.5, 0.42, smoothstep(angle, 96, 122));
}

function beardLine(angle: number) {
  if (angle < 24) return 0.73;
  if (angle < 52) return lerp(0.73, 0.96, smoothstep(angle, 24, 52));
  if (angle < 66) return lerp(0.96, 1.2, smoothstep(angle, 52, 66));
  if (angle < 84) return lerp(1.2, 1.75, smoothstep(angle, 64, 74));
  return lerp(1.75, -0.4, smoothstep(angle, 84, 100));
}

function addEars(head: THREE.Group, skin: THREE.Material) {
  const outline = new THREE.Shape();
  outline.moveTo(0, -0.2);
  outline.bezierCurveTo(-0.02, 0.05, -0.03, 0.2, 0.05, 0.29);
  outline.bezierCurveTo(0.14, 0.38, 0.33, 0.33, 0.34, 0.15);
  outline.bezierCurveTo(0.345, 0, 0.24, -0.08, 0.2, -0.2);
  outline.bezierCurveTo(0.17, -0.31, 0.03, -0.33, 0, -0.2);
  const rim: Point[] = [
    [0.04, 0.12, 0.08],
    [0.06, 0.26, 0.09],
    [0.18, 0.325, 0.09],
    [0.305, 0.24, 0.09],
    [0.315, 0.1, 0.085],
    [0.24, -0.06, 0.08],
    [0.19, -0.17, 0.07],
  ];
  const inside = matte("#cf8d70", { roughness: 0.8 });

  for (const side of [-1, 1]) {
    const place = addGroup(head, side * 1.045, 1.1, 0);
    place.scale.x = side;
    const ear = addGroup(place);
    ear.rotation.set(0, 1.02, -0.06);
    const flap = new THREE.ExtrudeGeometry(outline, {
      depth: 0.035,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 4,
      curveSegments: 14,
    });
    add(ear, flap, skin);
    add(ear, tube(rim, 40, 0.034), skin);
    const hollow = add(ear, sphere(0.1, 18, 12), inside, 0.14, 0.05, 0.058);
    hollow.scale.set(0.85, 1.5, 0.2);
    hollow.castShadow = false;
  }
}

const CURL_SHAPES: readonly (readonly Point[])[] = [
  [
    [0, -0.03, 0.03],
    [0.03, 0.06, 0.03],
    [-0.03, 0.13, -0.08],
    [0.03, 0.1, -0.24],
    [0, 0.04, -0.36],
  ],
  [
    [0, -0.03, 0.03],
    [-0.05, 0.06, 0.02],
    [0.04, 0.15, -0.06],
    [0.06, 0.12, -0.2],
    [-0.03, 0.08, -0.3],
  ],
];
const CURL_COLORS = ["#170e0a", "#241712"];
const CURL_ATTEMPTS = 300;

function addCurls(head: THREE.Group, skull: THREE.BufferGeometry, spots: readonly number[]) {
  const random = seededRandom(33);
  const position = skull.getAttribute("position");
  const normals = skull.getAttribute("normal");
  const root = new THREE.Vector3();
  const up = new THREE.Vector3();
  const back = new THREE.Vector3();
  const side = new THREE.Vector3();
  const lift = new THREE.Vector3();
  const placements: [THREE.Matrix4[], THREE.Matrix4[]] = [[], []];

  for (let attempt = 0; attempt < CURL_ATTEMPTS; attempt++) {
    const spot = itemAt(spots, Math.floor(random() * spots.length));
    root.fromBufferAttribute(position, spot);
    up.fromBufferAttribute(normals, spot);
    const y = root.y + HEAD_CENTER_Y;
    const isUnderCap = Math.hypot(root.x, root.z + 0.56) < 0.62;
    const isTooLow = y < 2.14 + smoothstep(Math.abs(root.x), 0.4, 0.84) * 0.1;
    if (isUnderCap || Math.abs(root.x) > 0.84 || isTooLow) continue;

    const atForehead = smoothstep(root.z, 0.3, 0.85) * (1 - smoothstep(Math.abs(root.x + 0.06), 0.34, 0.82) * 0.8);
    const atEdge = 1 - smoothstep(y, 2.08, 2.3);
    back
      .set(-0.25 + (random() - 0.5) * 0.6, atForehead * 0.8, -0.95 + (random() - 0.5) * 0.3)
      .addScaledVector(up, 0.08 + atForehead * 0.3)
      .normalize();
    side.crossVectors(up, back).normalize();
    lift.crossVectors(back, side).normalize();
    const size =
      (0.56 + random() * 0.14 + atForehead * (0.34 + random() * 0.3)) *
      (1 - atEdge * 0.45) *
      (1 - smoothstep(Math.abs(root.x), 0.62, 1) * 0.35);
    const placement = new THREE.Matrix4()
      .makeBasis(side, lift, back.clone().negate())
      .scale(new THREE.Vector3(size * 1.15, size, size))
      .setPosition(root.x + up.x * 0.03, y + up.y * 0.03, root.z + up.z * 0.03);
    placements[attempt % 2 === 0 ? 0 : 1].push(placement);
  }

  placements.forEach((curls, shape) => {
    const thickness = (share: number) => Math.sin(Math.PI * (0.18 + share * 0.8));
    const geometry = taperedTube(itemAt(CURL_SHAPES, shape), 12, 0.07, 7, thickness);
    const mesh = new THREE.InstancedMesh(geometry, matte(itemAt(CURL_COLORS, shape), { roughness: 0.85 }), curls.length);
    curls.forEach((placement, index) => mesh.setMatrixAt(index, placement));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    head.add(mesh);
  });
}

function addSkullcap(head: THREE.Group) {
  const cap = addGroup(head, 0, 2.31, -0.56);
  cap.rotation.x = -0.42;
  const addBand = (radius: number, color: string, from: number, to: number) => {
    const cloth = matte(color, { roughness: 1, side: THREE.DoubleSide });
    add(cap, sphereBand(radius, 48, 10, from, to), cloth, 0, -0.19, 0).scale.y = 0.52;
  };
  addBand(0.78, "#0c0c0f", 0, 0.86);
  addBand(0.787, "#1d1d22", 0.8, 0.86);
}

function addEyes(head: THREE.Group, white: THREE.Material) {
  const lid = matte("#dc9f80", { roughness: 0.7 });
  const lashes = matte("#2a1712", { roughness: 0.9 });
  const pupil = matte("#17120f", { roughness: 0.2 });
  const iris = matte("#7f8262", { roughness: 0.3 });
  const irisEdge = matte("#454a35", { roughness: 0.4 });

  for (const x of EYE_XS) {
    const eye = addGroup(head, x, 1.235, 1);
    eye.rotation.z = Math.sign(x) * 0.05;
    // A little bigger than life, because the whole head is only a few hundred pixels high.
    eye.scale.set(1.12, 1.15, 1);
    const ball = addGroup(eye);
    ball.scale.set(1, 0.88, 0.44);
    add(ball, sphere(0.2, 36, 26), white);
    const addDisc = (radius: number, size: number, material: THREE.Material) => {
      const disc = add(ball, sphereBand(radius, 36, 10, 0, size), material);
      disc.rotation.x = Math.PI / 2;
      disc.castShadow = false;
    };
    addDisc(0.2015, 0.6, irisEdge);
    addDisc(0.2025, 0.52, iris);
    addDisc(0.2035, 0.27, pupil);
    add(ball, sphere(0.02, 10, 8), glowing("#fff", 0.7), 0.045, 0.05, 0.193).scale.z = 0.4;

    const addLid = (from: number, to: number, material: THREE.Material, size: number, tilt: number) => {
      const band = add(eye, sphereBand(size * 0.2, 36, 14, from, to), material);
      band.scale.set(1.05, 0.95, 0.6);
      band.rotation.x = tilt;
    };
    addLid(0, 1.36, lid, 1.06, -0.62);
    addLid(1.3, 1.385, lashes, 1.085, -0.62);
    addLid(1.95, Math.PI, lid, 1.05, 0.42);
  }
}

function addBrows(head: THREE.Group) {
  const hair = matte(HAIR, { roughness: 0.9 });
  for (const x of EYE_XS) {
    const side = Math.sign(x);
    const arch: Point[] = [
      [side * -0.28, 0, 0.02],
      [side * -0.08, 0.035, 0.02],
      [side * 0.15, 0.04, -0.02],
      [side * 0.34, -0.05, -0.11],
    ];
    add(head, tube(arch, 20, 0.056, 10), hair, x, 1.6, 1.055).scale.z = 0.7;
  }
}

function addNose(head: THREE.Group, skin: THREE.Material) {
  const bridge: Point[] = [
    [0, 1.46, 0.98],
    [0, 1.3, 1.07],
    [0, 1.12, 1.15],
    [0, 0.97, 1.215],
  ];
  add(head, taperedTube(bridge, 20, 0.1, 16, (share) => 0.62 + share * 0.42), skin);
  add(head, sphere(0.118, 24, 18), skin, 0, 0.95, 1.195).scale.set(1, 0.82, 0.92);
  for (const x of [-0.105, 0.105]) add(head, sphere(0.075, 18, 12), skin, x, 0.93, 1.11).scale.set(0.92, 0.82, 1.1);
}

function addSmile(head: THREE.Group, white: THREE.Material) {
  const mouth = new THREE.Shape();
  mouth.moveTo(-0.36, 0.06);
  mouth.quadraticCurveTo(0, -0.045, 0.36, 0.06);
  mouth.quadraticCurveTo(0.26, -0.18, 0, -0.19);
  mouth.quadraticCurveTo(-0.26, -0.18, -0.36, 0.06);
  const lipShape = new THREE.ExtrudeGeometry(mouth, {
    depth: 0.03,
    bevelSize: 0.032,
    bevelThickness: 0.02,
    bevelSegments: 4,
    curveSegments: 24,
  });
  const teethShape = new THREE.ExtrudeGeometry(mouth, { depth: 0.05, bevelEnabled: false, curveSegments: 24 });
  const lips = add(head, lipShape, matte("#a85d50", { roughness: 0.6 }), 0, 0.5, 1.065);
  const teeth = add(head, teethShape, white, 0, 0.503, 1.078);
  teeth.scale.set(0.94, 0.86, 1);
  lips.castShadow = false;
  teeth.castShadow = false;
}

function addGlasses(head: THREE.Group) {
  const frame = matte(GLASSES, { roughness: 0.3 });
  const rimCorners = 36;
  const rim = Array.from({ length: rimCorners }, (_, corner): Point => {
    const angle = (corner / rimCorners) * FULL_TURN;
    const across = Math.cos(angle);
    const upwards = Math.sin(angle);
    return [
      Math.sign(across) * Math.abs(across) ** 0.78 * 0.4,
      Math.sign(upwards) * Math.abs(upwards) ** 0.84 * (upwards > 0 ? 0.31 : 0.36),
      across * across * -0.05,
    ];
  });
  for (const x of EYE_XS) add(head, tube(rim, 96, 0.036, 10, true), frame, x, 1.22, 1.24).castShadow = false;

  const bridge: Point[] = [
    [-0.09, 0, 0],
    [0, 0.045, 0.03],
    [0.09, 0, 0],
  ];
  add(head, tube(bridge, 12, 0.03), frame, 0, 1.3, 1.23);
  for (const side of [-1, 1]) {
    const temple: Point[] = [
      [0.86 * side, 1.32, 1.18],
      [1.03 * side, 1.33, 0.98],
      [1.14 * side, 1.32, 0.6],
      [1.15 * side, 1.28, 0.05],
    ];
    add(head, tube(temple, 24, 0.034), frame);
  }
}

export function createDovidHead() {
  const head = new THREE.Group();
  const skin = matte(SKIN, { roughness: 0.65 });
  const white = matte("#ffffff", { roughness: 0.35 });
  const { geometry, curlSpots } = createSkull();
  add(head, geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }), 0, HEAD_CENTER_Y, 0);
  addEars(head, skin);
  addCurls(head, geometry, curlSpots);
  addSkullcap(head);
  addEyes(head, white);
  addBrows(head);
  addNose(head, skin);
  addSmile(head, white);
  addGlasses(head);
  return head;
}
