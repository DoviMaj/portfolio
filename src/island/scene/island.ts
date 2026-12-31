import * as THREE from "three";
import { createBoat } from "./boat";
import { createBuilder } from "./builder";
import type { Building } from "./buildings/building";
import { createLot } from "./buildings/contact";
import { createSchool } from "./buildings/learnctl";
import { createShip } from "./buildings/odin";
import { createSignpost } from "./buildings/signpost";
import { createWorkshop } from "./buildings/skills";
import { createShoppingStreet } from "./buildings/storefront";
import { createTabrowTower } from "./buildings/tabrow";
import { createBuildingSite } from "./buildings/trusstor";
import { createDovid } from "./dovid";
import type { Direction, HeldKeys, IslandEvents } from "./events";
import { swingLimbs } from "./figure";
import { createHalls } from "./hall";
import { createHiddenThings } from "./hidden";
import type { TechLogo } from "./interiors";
import { isOnPier, isOnRiver, LAST_STOP, nearestStop, pathZ, RIVER, STOP_XS, stopAtX } from "./layout";
import { mergeFixed } from "./mergeFixed";
import { angleBetween, clamp, damp, ease, itemAt, lerp, popUp } from "./motion";
import { addNature } from "./nature";
import { createStage, type Stage } from "./stage";
import { createVillagers } from "./villagers";
import { createWalker } from "./walker";

const SKIES = ["#123b3f", "#4b2147", "#16305c", "#14494a", "#5b2a33", "#1f4470", "#3b2b61", "#123b3f"];
const FOG = { near: 24, far: 62 };
const NO_FOG = { near: 200, far: 400 };
const CLICK_MOVES_LESS_THAN = 8;
/** Buildings further than this from the middle of the picture are out of it. */
const IN_PICTURE = 30;
const START_FACING = 0.5;

/** Heights and widths in metres: the name floats above a building, the card points at its left side. */
interface Plot extends Building {
  nameY: number;
  halfWidth: number;
  /** How far he keeps from its middle. */
  radius: number;
}

export interface Island {
  /** 2.5 is halfway between stop 2 and stop 3. */
  scrollTo: (stop: number) => void;
  visit: (stop: number) => void;
  hold: (direction: Direction, isHeld: boolean) => void;
  buildHouse: () => void;
  /** Brings the camera closer to the building he stands at. */
  lookCloser: (isClose: boolean) => void;
  enter: (project: number, logos: readonly TechLogo[]) => void;
  leave: () => void;
  hallPosition: () => number;
  walkToHall: (hall: number) => void;
  nudgeHall: (halls: number) => void;
  stop: () => void;
}

function addLights(stage: Stage) {
  stage.scene.add(new THREE.HemisphereLight("#bfe8ff", "#1d4a2c", 0.8));
  const sun = new THREE.DirectionalLight("#ffe2b0", 2.1);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(stage.shadowMapSize);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 14, bottom: -14, far: 60 });
  stage.scene.add(sun, sun.target);
  return sun;
}

function createPlots(scene: THREE.Scene) {
  const lot = createLot();
  const plots: Plot[] = [
    { ...createSignpost(), nameY: 2.9, halfWidth: 1, radius: 0.5 },
    { ...createShoppingStreet(), nameY: 3.75, halfWidth: 2.75, radius: 2.5 },
    { ...createTabrowTower(), nameY: 5.4, halfWidth: 2.2, radius: 2.5 },
    { ...createSchool(), nameY: 4.9, halfWidth: 2.95, radius: 2.5 },
    { ...createWorkshop(), nameY: 3.3, halfWidth: 2.6, radius: 2.5 },
    { ...createBuildingSite(), nameY: 5.1, halfWidth: 2.8, radius: 2.5 },
    { ...createShip(), nameY: 5.5, halfWidth: 3.5, radius: 2.5 },
    { ...lot, nameY: 3.4, halfWidth: 1.5, radius: 1.75 },
  ];
  plots.forEach(({ group }, stop) => {
    const x = itemAt(STOP_XS, stop);
    group.position.set(x, 0, pathZ(x) - 3.3);
    mergeFixed(group);
    scene.add(group);
  });
  return { plots, house: lot.house };
}

/** Marks the place he was sent to. */
function createGoalRing(scene: THREE.Scene) {
  const look = new THREE.MeshBasicMaterial({ color: "#fff6df", transparent: true, opacity: 0 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 40), look);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  scene.add(ring);
  return ring;
}

/** Builds the island on a canvas and keeps it going. Gives null where the browser can't draw 3D. */
export function createIsland(canvas: HTMLCanvasElement, events: IslandEvents): Island | null {
  const createdStage = createStage(canvas);
  if (!createdStage) return null;
  const stage: Stage = createdStage;
  const { scene, camera } = stage;
  const held: HeldKeys = { left: false, right: false, up: false, down: false };

  const skies = SKIES.map((color) => new THREE.Color(color));
  const sky = itemAt(skies, 0).clone();
  const fog = new THREE.Fog(sky.clone(), FOG.near, FOG.far);
  scene.background = sky;
  scene.fog = fog;
  const sun = addLights(stage);
  const nature = addNature(scene);
  const { plots, house } = createPlots(scene);
  const hidden = createHiddenThings(scene, stage.prefersStill, events.onHiddenFound);
  const dovid = createDovid();
  scene.add(dovid.group);
  const boat = createBoat(scene, dovid);
  const villagers = createVillagers(scene);
  const builder = createBuilder(scene, house);
  const goalRing = createGoalRing(scene);
  const halls = createHalls(stage, sun, dovid, held, events);
  const walker = createWalker(held, stage.prefersStill, [
    ...plots.map(({ group, radius }) => ({ x: group.position.x, z: group.position.z, radius })),
    ...nature.obstacles.map((trunk) => ({ ...trunk, radius: trunk.radius + 0.25 })),
    ...hidden.obstacles.map((obstacle) => ({ ...obstacle, radius: obstacle.radius + 0.25 })),
  ]);

  /** What the camera looks at. It follows him a little later. */
  const focus = new THREE.Vector2(0, pathZ(0));
  const raised: number[] = plots.map((_, stop) => (stop < 2 ? 1 : 0));
  const hoverSizes = plots.map(() => 1);
  const raycaster = new THREE.Raycaster();
  const ground = new THREE.Plane(THREE.Object3D.DEFAULT_UP, 0);
  const onScreen = new THREE.Vector3();
  let isInside = false;
  let facing = START_FACING;
  let stride = 0;
  let riverView = 0;
  let closeness = 0;
  let wantsCloser = false;
  let reportedStop = -1;
  let hoveredStop = 0;
  let enterOnArrival = 0;
  let pointerAt: THREE.Vector2 | null = null;

  // ---- Clicking and pointing ----

  function toCanvas(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    return new THREE.Vector2(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      1 - ((event.clientY - bounds.top) / bounds.height) * 2,
    );
  }

  /** The stop whose building is under the pointer, or 0. */
  function buildingUnderPointer() {
    let nearest = Infinity;
    let hitStop = 0;
    plots.forEach(({ group }, stop) => {
      if (stop === 0 || Math.abs(group.position.x - focus.x) > 16) return;
      const [hit] = raycaster.intersectObject(group, true);
      if (!hit || hit.distance >= nearest) return;
      nearest = hit.distance;
      hitStop = stop;
    });
    return hitStop;
  }

  function placeGoalRing({ x, y }: THREE.Vector2) {
    goalRing.position.x = x;
    goalRing.position.z = y;
  }

  function visit(stop: number) {
    placeGoalRing(walker.visit(stop));
    enterOnArrival = stop < LAST_STOP ? stop : 0;
  }

  function clickAt(pointer: THREE.Vector2) {
    if (isInside) {
      halls.step(pointer.x > (stage.isPortrait ? 0 : -0.28) ? 1 : -1);
      return;
    }
    raycaster.setFromCamera(pointer, camera);
    if (hidden.isDuckHit(raycaster)) {
      hidden.pokeDuck();
      return;
    }
    const stop = buildingUnderPointer();
    if (stop > 0) {
      visit(stop);
      return;
    }
    const spot = raycaster.ray.intersectPlane(ground, new THREE.Vector3());
    if (!spot || spot.z <= -20) return;
    enterOnArrival = 0;
    placeGoalRing(walker.walkTo(spot.x, spot.z));
    goalRing.material.opacity = 0.9;
  }

  let pressedAt: { x: number; y: number } | null = null;
  const { signal } = stage;
  canvas.addEventListener("pointerdown", ({ clientX, clientY }) => (pressedAt = { x: clientX, y: clientY }), { signal });
  canvas.addEventListener(
    "pointerup",
    (event) => {
      const isClick =
        pressedAt && Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y) <= CLICK_MOVES_LESS_THAN;
      pressedAt = null;
      if (isClick) clickAt(toCanvas(event));
    },
    { signal },
  );
  if (!stage.isTouch) {
    canvas.addEventListener("pointermove", (event) => (pointerAt = toCanvas(event)), { signal });
    canvas.addEventListener(
      "pointerleave",
      () => {
        pointerAt = null;
        hoveredStop = 0;
      },
      { signal },
    );
  }

  // ---- Every frame outside ----

  function moveDovid(seconds: number, secondsSinceLast: number, isStill: boolean) {
    const { place, velocity } = walker;
    const speed = velocity.length();
    const effort = clamp(speed / 5, 0, 1);
    const isWalking = speed > 0.25;
    const wantedFacing = isWalking ? Math.atan2(velocity.x, velocity.y) : 0.25 - stage.pointer.x * 0.2;
    facing += angleBetween(facing, wantedFacing) * (1 - Math.exp(secondsSinceLast * (isWalking ? -12 : -3)));
    stride += secondsSinceLast * (3.4 + Math.min(speed, 10) * 0.66) * 1.5;
    const swing = Math.sin(stride) * effort;
    swingLimbs(dovid, swing, 0.85, 0.8);
    dovid.group.position.set(place.x, Math.abs(swing) * 0.07 + (isOnPier(place.x) ? 0.11 : 0), place.y);
    dovid.tassels.forEach((tassel, index) => {
      tassel.rotation.x = isStill ? 0 : Math.sin(stride + index) * effort * 0.45;
      tassel.rotation.z = (index % 2 ? 1 : -1) * (0.1 + effort * 0.12);
    });
    if (isOnRiver(place.x) && !isStill) {
      facing = boat.paddle(place.x, place.y, velocity.x, seconds, secondsSinceLast);
    } else {
      boat.putAway();
    }
    dovid.group.rotation.y = facing;
    boat.float(place.x, seconds, secondsSinceLast, isStill);
  }

  function moveCamera(secondsSinceLast: number, isStill: boolean) {
    const { isPortrait, aspect } = stage;
    focus.x = damp(focus.x, walker.place.x, isStill ? 60 : 5, secondsSinceLast);
    focus.y = damp(focus.y, walker.place.y, isStill ? 60 : 4, secondsSinceLast);
    // Beside him there is room for the card of the building, on a phone it goes below.
    const x = focus.x - (isPortrait ? 0.5 : Math.min(3.1, aspect * 1.94));
    const z = focus.y * 0.94 + 0.45;
    const isNearRiver = focus.x > RIVER.west - 2 && focus.x < RIVER.east + 2;
    riverView = damp(riverView, isNearRiver ? 1 : 0, 2.2, secondsSinceLast);
    const lookY = isPortrait ? lerp(1.3, -2.1, clamp(focus.x / 6, 0, 1)) : 2.15 - riverView * 1.5;
    const eye = new THREE.Vector3(x, isPortrait ? 5.6 : 4.5, z + (isPortrait ? 13.6 : 12.2));
    const target = new THREE.Vector3(x, lookY, z - 2);

    closeness = isStill ? 0 : damp(closeness, wantsCloser ? 1 : 0, 4.5, secondsSinceLast);
    const building = plots[reportedStop]?.group.position;
    if (building && closeness > 0.001) {
      eye.lerp(new THREE.Vector3(building.x, 1.5, building.z + 3.2), closeness);
      target.lerp(new THREE.Vector3(building.x, 1.1, building.z), closeness);
    }
    camera.position.copy(eye);
    camera.lookAt(target);
    // The names and cards below are placed with this frame's camera.
    camera.updateMatrixWorld();
    sun.position.set(focus.x - 9, 11, 10 + focus.y);
    sun.target.position.set(focus.x, 0, focus.y - 2);
  }

  function paintSky() {
    const place = clamp(stopAtX(focus.x), 0, LAST_STOP);
    const before = Math.floor(place);
    const after = Math.min(LAST_STOP, before + 1);
    sky.copy(itemAt(skies, before)).lerp(itemAt(skies, after), ease(place - before));
    fog.color.copy(sky);
  }

  function reportStop() {
    const stop = nearestStop(walker.place.x);
    if (stop === reportedStop) return;
    reportedStop = stop;
    events.onStop(stop, walker.getMode() === "scroll");
  }

  function updateHover() {
    if (!pointerAt) return;
    raycaster.setFromCamera(pointerAt, camera);
    pointerAt = null;
    hoveredStop = buildingUnderPointer();
    canvas.style.cursor = hoveredStop ? "pointer" : "default";
  }

  function toPixels(x: number, y: number, z: number) {
    const { width, height } = stage;
    onScreen.set(x, y, z).project(camera);
    return { x: (onScreen.x * 0.5 + 0.5) * width, y: (0.5 - onScreen.y * 0.5) * height, isAhead: onScreen.z < 1 };
  }

  function updatePlots(seconds: number, secondsSinceLast: number, isStill: boolean) {
    plots.forEach(({ group, animate, nameY, halfWidth }, stop) => {
      const { x, z } = group.position;
      const distance = Math.abs(walker.place.x - x);
      const wasRaised = itemAt(raised, stop);
      if (distance < 8.2) raised[stop] = isStill ? 1 : Math.min(1, wasRaised + secondsSinceLast * 1.5);
      const isHovered = stop > 0 && hoveredStop === stop;
      hoverSizes[stop] = isStill ? 1 : damp(itemAt(hoverSizes, stop), isHovered ? 1.06 : 1, 10, secondsSinceLast);
      const share = itemAt(raised, stop);
      group.scale.setScalar(popUp(share) * itemAt(hoverSizes, stop));
      group.visible = Math.abs(focus.x - x) < IN_PICTURE;
      if (group.visible && !isStill) animate?.(seconds);

      const cardShare = 1 - clamp((distance - 3.4) / 1.3, 0, 1);
      const name = toPixels(x, nameY, z);
      const card = toPixels(x - halfWidth, 1.75, z);
      events.onSignMove(stop, {
        nameX: name.x,
        nameY: name.y,
        nameOpacity: name.isAhead ? (1 - cardShare) * share : 0,
        cardX: card.x,
        cardY: card.y,
        cardOpacity: cardShare * share,
        isPortrait: stage.isPortrait,
      });
    });
  }

  function updateGoalRing(seconds: number, secondsSinceLast: number, isStill: boolean) {
    const isShown = walker.getMode() === "click" && walker.velocity.length() > 0.3;
    goalRing.material.opacity = damp(goalRing.material.opacity, isShown ? 0.9 : 0, 6, secondsSinceLast);
    goalRing.scale.setScalar(isStill ? 1 : 1 + Math.sin(seconds * 6) * 0.08);
  }

  function enterIfArrived() {
    if (walker.getMode() !== "visit") enterOnArrival = 0;
    if (!enterOnArrival || !walker.hasReached(itemAt(STOP_XS, enterOnArrival))) return;
    const project = enterOnArrival;
    enterOnArrival = 0;
    events.onEnter(project);
  }

  function updateOutside(seconds: number, secondsSinceLast: number) {
    const isStill = stage.prefersStill();
    walker.update(secondsSinceLast);
    moveDovid(seconds, secondsSinceLast, isStill);
    hidden.lookAround(walker.place);
    if (isStill) {
      hidden.holdStill();
    } else {
      hidden.animate(walker.place, seconds, secondsSinceLast);
      nature.animate(secondsSinceLast);
      villagers.animate(seconds, secondsSinceLast);
    }
    updateGoalRing(seconds, secondsSinceLast, isStill);
    enterIfArrived();
    reportStop();
    moveCamera(secondsSinceLast, isStill);
    paintSky();
    updateHover();
    builder.update(seconds, secondsSinceLast, isStill);
    updatePlots(seconds, secondsSinceLast, isStill);
    const head = builder.getHeadTop();
    const bubble = toPixels(head.x, head.y, head.z);
    events.onBubbleMove(bubble.x, bubble.y, walker.place.x > itemAt(STOP_XS, LAST_STOP) - 5);
  }

  stage.start((secondsSinceLast, seconds) => {
    if (isInside) halls.update({ seconds, secondsSinceLast });
    else updateOutside(seconds, secondsSinceLast);
  }, events.onReady);

  return {
    scrollTo(stop) {
      enterOnArrival = 0;
      walker.scrollTo(stop);
    },
    visit,
    hold(direction, isHeld) {
      held[direction] = isHeld;
    },
    buildHouse: builder.build,
    lookCloser(isClose) {
      wantsCloser = isClose;
    },
    enter(project, logos) {
      held.left = held.right = held.up = held.down = false;
      wantsCloser = false;
      closeness = 0;
      isInside = true;
      boat.putAway();
      fog.near = NO_FOG.near;
      fog.far = NO_FOG.far;
      halls.open(project, logos);
    },
    leave() {
      isInside = false;
      facing = START_FACING;
      fog.near = FOG.near;
      fog.far = FOG.far;
      halls.close();
    },
    hallPosition: halls.where,
    walkToHall: halls.walkTo,
    nudgeHall: halls.nudge,
    stop: stage.stop,
  };
}
