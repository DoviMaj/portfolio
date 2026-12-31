import * as THREE from "three";
import { AGENT_COLORS, agentFigure, type FigureColors } from "../figure";
import { dark, red, steel, stone, trim, wood } from "../materials";
import { keepApart } from "../mergeFixed";
import { itemAt } from "../motion";
import { canvasTexture, createCanvas, paintBox, paintText, textSign, type Brush } from "../paint";
import { add, addGroup, box, cylinder, FULL_TURN, glowing, matte, sphere, sphereBand } from "../shapes";
import type { Building } from "./building";

const TOWER = { x: 1.5, z: -0.2 };
const SCREEN = { width: 1280, height: 800 };
const REPAINT_EVERY_S = 0.5;
const STUCK_AGENT = "Nova";
const AGENTS = [STUCK_AGENT, "Maple", "Quill", "Cedar"];

function paintFace(brush: Brush, x: number, y: number, size: number, colors: FigureColors) {
  const paint = (color: string, left: number, top: number, width: number, height: number, corner: number) =>
    paintBox(brush, color, x + size * left, y + size * top, size * width, size * height, corner);
  paint(colors.clothes, 0, 0, 1, 1, size * 0.2);
  paint(colors.skin, 0.2, 0.28, 0.6, 0.5, size * 0.08);
  paint(colors.hair, 0.15, 0.16, 0.7, 0.22, size * 0.08);
  paint("#111", 0.34, 0.5, 0.08, 0.13, 1);
  paint("#111", 0.58, 0.5, 0.08, 0.13, 1);
}

/** The inbox on the wall: an agent gets stuck, waits for a yes, and works on. */
function paintInbox(brush: Brush, seconds: number) {
  const isStuck = seconds % 8 <= 5;
  brush.fillStyle = "#0d1440";
  brush.fillRect(0, 0, SCREEN.width, SCREEN.height);
  paintText(
    brush,
    isStuck ? `${STUCK_AGENT} needs you` : "Nobody is stuck",
    60,
    120,
    82,
    isStuck ? "#ffc96b" : "#9ff0d2",
  );
  AGENTS.forEach((name, index) => {
    const top = 180 + index * 150;
    const isWaiting = isStuck && name === STUCK_AGENT;
    paintBox(brush, isWaiting ? "#3b4aa8" : "#1c2768", 50, top, 1180, 130, 22);
    paintFace(brush, 74, top + 18, 94, itemAt(AGENT_COLORS, index));
    paintText(brush, `${name} ${isWaiting ? "is waiting for a yes" : "is working"}`, 205, top + 84, 58, "#fff");
    if (!isWaiting) return;
    paintBox(brush, "#8fb4ff", 960, top + 24, 230, 82, 18);
    paintText(brush, "Allow", 1006, top + 84, 54, "#0a1138");
  });
}

function addTower(group: THREE.Group, walls: THREE.Material) {
  const { x, z } = TOWER;
  const band = matte("#4b6bf0");
  const frame = matte("#1a2552");
  const windows = matte("#9fd4ee", { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.42 });
  add(group, cylinder(0.42, 0.56, 3, 28), trim, x, 1.6, z);
  for (const y of [1, 1.9, 2.7]) add(group, cylinder(0.5 - y * 0.035, 0.51 - y * 0.035, 0.16, 28), band, x, y, z);
  add(group, box(0.36, 0.7, 0.1, 0.02), wood, x, 0.48, 0.33);
  add(group, cylinder(1.02, 0.6, 0.34, 8), walls, x, 3.2, z);
  add(group, cylinder(1.12, 0.98, 0.72, 8), windows, x, 3.72, z).castShadow = false;
  const windowCount = 8;
  for (let index = 0; index < windowCount; index++) {
    const angle = ((index + 0.5) / windowCount) * FULL_TURN;
    const post = cylinder(0.025, 0.025, 0.74, 8);
    add(group, post, frame, x + Math.sin(angle), 3.72, z + Math.cos(angle)).rotation.set(
      Math.cos(angle) * 0.19,
      0,
      -Math.sin(angle) * 0.19,
    );
  }
  add(group, cylinder(1.26, 1.2, 0.16, 8), walls, x, 4.16, z);
  add(group, new THREE.ConeGeometry(1.05, 0.34, 8), red, x, 4.4, z);
}

function addRadar(group: THREE.Group) {
  const radar = keepApart(addGroup(group, TOWER.x, 4.72, TOWER.z));
  add(radar, cylinder(0.03, 0.03, 0.4), steel, 0, -0.05, 0);
  const bowl = matte("#fff", { side: THREE.DoubleSide, roughness: 0.4 });
  add(radar, sphereBand(0.36, 28, 10, 0, 1), bowl, 0, 0.12, 0.24).rotation.x = -1.9;
  add(radar, sphere(0.05, 12, 8), red, 0, 0.27, 0.32);
  return radar;
}

export function createTabrowTower(): Building {
  const group = new THREE.Group();
  const walls = matte("#24336f");
  add(group, box(4.3, 0.14, 2.1, 0.03), stone, 0.1, 0.07, 0);
  add(group, box(2.9, 1.95, 1.4, 0.05), walls, -0.55, 1.1, -0.15);
  add(group, box(3.02, 0.12, 1.52, 0.02), trim, -0.55, 2.12, -0.15);
  add(group, box(2.56, 1.62, 0.08, 0.03), dark, -0.55, 1.16, 0.58);

  const { canvas, brush } = createCanvas(SCREEN.width, SCREEN.height);
  const picture = canvasTexture(canvas);
  paintInbox(brush, 0);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.42, 1.5),
    new THREE.MeshBasicMaterial({ map: picture, toneMapped: false }),
  );
  screen.position.set(-0.55, 1.16, 0.63);
  group.add(screen);
  const sign = textSign("AGENT CONTROL", 1.7, 0.2, {
    background: "#24336f",
    color: "#fff3dc",
    font: "700 38px Arial, sans-serif",
  });
  sign.position.set(-0.55, 2.02, 0.625);
  group.add(sign);

  addTower(group, walls);
  const radar = addRadar(group);
  const warningLight = keepApart(add(group, sphere(0.075, 14, 10), glowing("#ff5a45", 1.5), -1.8, 2.35, -0.15));
  const lookouts = [
    { x: -0.45, z: 0.35 },
    { x: 0.12, z: 0.55 },
    { x: 0.6, z: 0.2 },
  ].map(({ x, z }, index) => {
    const lookout = agentFigure(index);
    lookout.group.scale.setScalar(0.62);
    lookout.group.position.set(TOWER.x + x, 3.36, TOWER.z + z);
    keepApart(lookout.head);
    group.add(lookout.group);
    return lookout;
  });

  let paintedAt = 0;
  return {
    group,
    animate(seconds) {
      radar.rotation.y = seconds * 0.9;
      warningLight.material.emissiveIntensity = Math.sin(seconds * 4) > 0 ? 2.2 : 0.3;
      lookouts.forEach((lookout, index) => {
        lookout.head.rotation.y = Math.sin(seconds * 0.8 + index * 2) * 0.5;
      });
      if (seconds - paintedAt < REPAINT_EVERY_S) return;
      paintedAt = seconds;
      paintInbox(brush, seconds);
      picture.needsUpdate = true;
    },
  };
}
