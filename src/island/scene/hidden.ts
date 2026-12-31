import * as THREE from "three";
import { createConfetti } from "./confetti";
import { createFigure } from "./figure";
import { HIDDEN, HIDDEN_COUNT, HIDDEN_PLACES, isOnRiver, type Obstacle } from "./layout";
import { dark, gold, stone, trim, wood } from "./materials";
import { keepApart, mergeFixed } from "./mergeFixed";
import { angleBetween, clamp, damp, itemAt } from "./motion";
import { textSign } from "./paint";
import { add, addGroup, box, cylinder, FULL_TURN, glowing, matte, sphere, sphereBand, tube } from "./shapes";

/** How close he has to come. The duck swims in the river and wants a click. */
const REACH: Partial<Record<number, number>> = {
  [HIDDEN.cat]: 1.7,
  [HIDDEN.lostSign]: 2,
  [HIDDEN.ladybird]: 1.1,
  [HIDDEN.sleeper]: 2,
  [HIDDEN.treasure]: 1.8,
};
const DUCK_Y = -0.38;
const OPEN_LID = -1.75;
const CONFETTI = { find: 22, last: 70 };

function createCat(place: THREE.Group) {
  const fur = matte("#e9963e", { roughness: 0.9 });
  const cat = keepApart(addGroup(place));
  add(cat, box(0.34, 0.32, 0.62, 0.13), fur, 0, 0.34, 0);
  const head = addGroup(cat, 0, 0.6, 0.34);
  add(head, box(0.38, 0.33, 0.32, 0.11), fur);
  for (const x of [-0.12, 0.12]) {
    add(head, new THREE.ConeGeometry(0.075, 0.16, 4), fur, x, 0.21, 0);
    add(head, sphere(0.032, 10, 8), dark, x * 0.75, 0.03, 0.155);
  }
  add(head, sphere(0.026, 10, 8), matte("#f58aa5"), 0, -0.035, 0.17);
  add(head, box(0.18, 0.1, 0.05, 0.03), trim, 0, -0.08, 0.145);
  const addLeg = (x: number, z: number, phase: number) => ({
    mesh: add(cat, cylinder(0.05, 0.05, 0.24, 10), fur, x, 0.12, z),
    phase,
  });
  const legs = [
    addLeg(-0.1, 0.2, 0),
    addLeg(0.1, 0.2, Math.PI),
    addLeg(-0.1, -0.2, Math.PI),
    addLeg(0.1, -0.2, 0),
  ];
  const tail = addGroup(cat, 0, 0.42, -0.3);
  const curl = tube(
    [
      [0, 0, 0],
      [0, 0.1, -0.16],
      [0, 0.32, -0.2],
      [0, 0.46, -0.1],
    ],
    16,
    0.045,
  );
  add(tail, curl, fur);

  return {
    follow(walker: THREE.Vector2, seconds: number, secondsSinceLast: number) {
      const wayX = walker.x - place.position.x;
      const wayZ = walker.y - place.position.z;
      const distance = Math.hypot(wayX, wayZ);
      if (distance > 30) {
        place.position.set(walker.x - 6, 0, walker.y);
        return;
      }
      const speed = distance > 1.5 ? Math.min(11, (distance - 1.5) * 4) : 0;
      if (speed) {
        place.position.x += (wayX / distance) * speed * secondsSinceLast;
        place.position.z += (wayZ / distance) * speed * secondsSinceLast;
      }
      if (speed > 0.2 || distance < 3) {
        cat.rotation.y += angleBetween(cat.rotation.y, Math.atan2(wayX, wayZ)) * Math.min(1, secondsSinceLast * 9);
      }
      const hurry = clamp(speed / 4, 0, 1);
      for (const { mesh, phase } of legs) mesh.rotation.x = Math.sin(seconds * 15 + phase) * 0.7 * hurry;
      cat.position.y = Math.abs(Math.sin(seconds * 15)) * 0.05 * hurry;
    },
    animate(seconds: number) {
      tail.rotation.z = Math.sin(seconds * 2.3) * 0.4;
      head.rotation.z = Math.sin(seconds * 0.9) * 0.12;
    },
  };
}

function addLostSign(place: THREE.Group) {
  add(place, cylinder(0.07, 0.09, 1.7), wood, 0, 0.85, 0);
  const board = addGroup(place, 0, 1.55, 0.06);
  board.rotation.z = -0.07;
  add(board, box(2, 0.92, 0.1, 0.03), wood);
  const paint = { background: "#8a5a34", color: "#fff3dc" };
  const number = textSign("404", 1.3, 0.46, { ...paint, font: "800 160px Arial, sans-serif" });
  const words = textSign("Path not found", 1.7, 0.24, { ...paint, font: "700 58px Arial, sans-serif" });
  number.position.set(0, 0.15, 0.065);
  words.position.set(0, -0.22, 0.065);
  board.add(number, words);
}

function createLadybird(place: THREE.Group) {
  const bug = keepApart(addGroup(place));
  add(bug, sphereBand(0.2, 24, 14, 0, Math.PI / 2), matte("#e4382f", { roughness: 0.35 }), 0, 0.06, 0).scale.set(
    1,
    0.85,
    1.2,
  );
  add(bug, sphere(0.11, 16, 12), dark, 0, 0.1, 0.24);
  add(bug, box(0.02, 0.03, 0.42, 0.005), dark, 0, 0.215, -0.01);
  for (const x of [-0.1, 0.1]) {
    for (const z of [0.09, -0.08]) add(bug, sphere(0.036, 10, 8), dark, x, 0.185, z);
  }
  for (const side of [-1, 1]) {
    for (const z of [-0.12, 0, 0.12]) {
      add(bug, cylinder(0.012, 0.012, 0.16, 6), dark, side * 0.2, 0.05, z).rotation.z = side * 1.1;
    }
  }
  mergeFixed(bug);
  return bug;
}

function createCamp(place: THREE.Group) {
  const stones = 9;
  for (let index = 0; index < stones; index++) {
    const angle = (index / stones) * FULL_TURN;
    add(place, new THREE.IcosahedronGeometry(0.13, 0), stone, Math.sin(angle) * 0.46, 0.07, Math.cos(angle) * 0.46);
  }
  for (let log = 0; log < 3; log++) {
    const angle = (log * FULL_TURN) / 3;
    add(place, cylinder(0.06, 0.06, 0.7), wood, 0, 0.13, 0).rotation.set(Math.PI / 2 - 0.25, angle, angle, "ZXY");
  }
  const flames = [
    { color: "#ff7a2f", radius: 0.24, height: 0.7 },
    { color: "#ffc44d", radius: 0.15, height: 0.48 },
  ].map(({ color, radius, height }) => {
    const shape = new THREE.ConeGeometry(radius, height, 14);
    const flame = keepApart(add(place, shape, glowing(color, 2), 0, 0.2 + height / 2, 0));
    flame.castShadow = false;
    return flame;
  });
  const sleeper = createFigure({ clothes: "#3fb39a", skin: "#c98b5e", hair: "#22335e" });
  sleeper.group.position.set(1.05, 0.1, -0.35);
  sleeper.group.rotation.y = -0.7;
  sleeper.group.scale.setScalar(0.95);
  sleeper.head.rotation.x = 0.32;
  keepApart(sleeper.head);
  place.add(sleeper.group);
  add(place, cylinder(0.2, 0.2, 1.3, 16), wood, -1, 0.2, -0.4).rotation.set(Math.PI / 2, 0, 0.5);
  const tent = matte("#4b6bf0", { flatShading: true });
  add(place, new THREE.ConeGeometry(1.05, 1.5, 4), tent, 0.2, 0.75, -1.7).rotation.y = Math.PI / 4;
  return { flames, sleeper };
}

function createDuck(place: THREE.Group) {
  const duck = keepApart(addGroup(place, 0, DUCK_Y, 0));
  const yellow = matte("#ffd21f", { roughness: 0.3 });
  add(duck, sphere(0.34, 28, 20), yellow, 0, 0.05, 0).scale.set(0.85, 0.72, 1.15);
  add(duck, sphere(0.21, 24, 18), yellow, 0, 0.42, 0.2);
  add(duck, sphere(0.1, 16, 12), matte("#ff8a1f"), 0, 0.38, 0.42).scale.set(1.1, 0.4, 1);
  for (const x of [-0.09, 0.09]) add(duck, sphere(0.03, 10, 8), dark, x, 0.48, 0.38);
  add(duck, new THREE.ConeGeometry(0.13, 0.26, 12), yellow, 0, 0.2, -0.38).rotation.x = -0.9;
  return duck;
}

function createChest(place: THREE.Group) {
  add(place, box(0.92, 0.46, 0.6, 0.04), wood, 0, 0.25, 0);
  for (const x of [-0.3, 0.3]) add(place, box(0.09, 0.48, 0.63, 0.01), gold, x, 0.25, 0);
  add(place, box(0.78, 0.06, 0.48, 0.02), gold, 0, 0.47, 0);
  for (let coin = 0; coin < 12; coin++) {
    const [x, y, z] = [-0.3 + (coin % 5) * 0.15, 0.52 + (coin % 3) * 0.02, -0.14 + (coin % 4) * 0.1];
    add(place, cylinder(0.08, 0.08, 0.025, 18), gold, x, y, z).rotation.x = (coin % 3) * 0.3;
  }
  const lid = keepApart(addGroup(place, 0, 0.48, -0.3));
  const roundTop = add(lid, cylinder(0.3, 0.3, 0.92, 24), wood, 0, 0.02, 0.3);
  roundTop.rotation.z = Math.PI / 2;
  roundTop.scale.x = 0.7;
  add(lid, box(0.16, 0.18, 0.06, 0.01), gold, 0, 0.02, 0.62);
  return lid;
}

/** Six things to find off the path. */
export function createHiddenThings(
  scene: THREE.Scene,
  isStill: () => boolean,
  onFound: (thing: number, foundCount: number) => void,
) {
  const places = HIDDEN_PLACES.map(([x, z]) => addGroup(scene, x, 0, z));
  const cat = createCat(itemAt(places, HIDDEN.cat));
  addLostSign(itemAt(places, HIDDEN.lostSign));
  const ladybird = createLadybird(itemAt(places, HIDDEN.ladybird));
  const camp = createCamp(itemAt(places, HIDDEN.sleeper));
  const duck = createDuck(itemAt(places, HIDDEN.duck));
  const lid = createChest(itemAt(places, HIDDEN.treasure));
  places.forEach(mergeFixed);
  const confetti = createConfetti(scene);
  const found = new Set<number>();
  let duckHop = 0;

  function find(thing: number) {
    if (found.has(thing)) return;
    found.add(thing);
    const isLast = found.size === HIDDEN_COUNT;
    const { x, z } = itemAt(places, thing).position;
    if (!isStill()) confetti.throwAt(x, thing === HIDDEN.duck ? 0.6 : 1, z, isLast ? CONFETTI.last : CONFETTI.find);
    onFound(thing, found.size);
  }

  const obstacles: Obstacle[] = [
    { thing: HIDDEN.lostSign, radius: 0.3 },
    { thing: HIDDEN.sleeper, radius: 0.62 },
    { thing: HIDDEN.treasure, radius: 0.62 },
  ].map(({ thing, radius }) => {
    const [x, z] = itemAt(HIDDEN_PLACES, thing);
    return { x, z, radius };
  });

  return {
    obstacles,

    isDuckHit: (raycaster: THREE.Raycaster) => raycaster.intersectObject(duck, true).length > 0,

    pokeDuck() {
      duckHop = 1;
      find(HIDDEN.duck);
    },

    lookAround(walker: THREE.Vector2) {
      places.forEach((place, thing) => {
        const reach = REACH[thing];
        if (reach === undefined || found.has(thing)) return;
        const wander = thing === HIDDEN.ladybird ? ladybird.position : { x: 0, z: 0 };
        const distance = Math.hypot(
          walker.x - place.position.x - wander.x,
          walker.y - place.position.z - wander.z,
        );
        if (distance < reach) find(thing);
      });
    },

    holdStill() {
      if (found.has(HIDDEN.treasure)) lid.rotation.x = OPEN_LID;
    },

    animate(walker: THREE.Vector2, seconds: number, secondsSinceLast: number) {
      if (found.has(HIDDEN.cat) && !isOnRiver(walker.x)) cat.follow(walker, seconds, secondsSinceLast);
      cat.animate(seconds);

      const lap = seconds * (found.has(HIDDEN.ladybird) ? 3.4 : 1.1);
      ladybird.position.set(Math.cos(lap) * 0.9, 0, Math.sin(lap) * 0.7);
      ladybird.rotation.y = Math.atan2(-Math.sin(lap) * 0.9, Math.cos(lap) * 0.7);

      camp.flames.forEach((flame, index) => {
        flame.scale.set(1 + Math.sin(seconds * 9 + index) * 0.1, 1 + Math.sin(seconds * 12 + index * 2) * 0.18, 1);
      });
      camp.sleeper.head.rotation.x = 0.32 + Math.sin(seconds * 1.2) * 0.07;

      duckHop = Math.max(0, duckHop - secondsSinceLast * 1.4);
      duck.position.y = DUCK_Y + Math.sin(seconds * 1.9) * 0.05 + Math.sin(duckHop * Math.PI) * 0.9;
      duck.rotation.y = 0.5 + Math.sin(seconds * 0.5) * 0.7 + duckHop * FULL_TURN;
      duck.rotation.z = Math.sin(seconds * 1.6) * 0.07;

      lid.rotation.x = damp(lid.rotation.x, found.has(HIDDEN.treasure) ? OPEN_LID : 0, 5, secondsSinceLast);
      confetti.animate(secondsSinceLast);
    },
  };
}
