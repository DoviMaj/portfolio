import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { clamp } from "./motion";

const LONGEST_FRAME_S = 0.05;
const MAX_PIXEL_RATIO = { touch: 1.75, mouse: 2 };
const SHADOW_MAP_SIZE = { touch: 1024, mouse: 2048 };
const FIELD_OF_VIEW = { portrait: 50, landscape: 36 };

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  isTouch: boolean;
  shadowMapSize: number;
  width: number;
  height: number;
  aspect: number;
  /** Taller than wide, as on a phone. */
  isPortrait: boolean;
  /** Where the pointer is, from -1 to 1. */
  pointer: { x: number; y: number };
  prefersStill: () => boolean;
  start: (drawFrame: (secondsSinceLast: number, seconds: number) => void, onReady: () => void) => void;
  /** Tidied up together with the stage. */
  signal: AbortSignal;
  stop: () => void;
}

/** Sets up the canvas, the camera and the drawing loop. Gives null where the browser can't draw 3D. */
export function createStage(canvas: HTMLCanvasElement): Stage | null {
  const isTouch = matchMedia("(pointer: coarse)").matches;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  } catch {
    return null;
  }
  // The check makes the page wait for the graphics driver.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.shadowMap.enabled = true;
  // The other kind needs a comparison in the graphics chip. In Safari on the iPhone simulator that fails, and puts the
  // whole island in the shade.
  renderer.shadowMap.type = isTouch ? THREE.VSMShadowMap : THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW.landscape, 1, 0.1, 200);
  const environment = new THREE.PMREMGenerator(renderer);
  scene.environment = environment.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.26;
  environment.dispose();

  const stillness = matchMedia("(prefers-reduced-motion: reduce)");
  const cleanup = new AbortController();
  let animation = 0;

  const stage: Stage = {
    scene,
    camera,
    isTouch,
    shadowMapSize: isTouch ? SHADOW_MAP_SIZE.touch : SHADOW_MAP_SIZE.mouse,
    width: 0,
    height: 0,
    aspect: 1.6,
    isPortrait: false,
    pointer: { x: 0, y: 0 },
    prefersStill: () => stillness.matches,
    signal: cleanup.signal,
    start(drawFrame, onReady) {
      let previousMs = 0;
      let seconds = 0;
      let isFirst = true;
      const tick = (nowMs: number) => {
        animation = requestAnimationFrame(tick);
        // After a pause, for example in another tab, the island goes on where it was.
        const secondsSinceLast = clamp((nowMs - previousMs) / 1000, 0, LONGEST_FRAME_S);
        previousMs = nowMs;
        seconds += secondsSinceLast;
        fitToCanvas();
        drawFrame(secondsSinceLast, seconds);
        renderer.render(scene, camera);
        if (isFirst) onReady();
        isFirst = false;
      };
      const begin = () => {
        if (cleanup.signal.aborted) return;
        previousMs = performance.now();
        animation = requestAnimationFrame(tick);
      };
      // The graphics driver prepares the materials in the background, so the page still answers meanwhile.
      renderer.compileAsync(scene, camera).then(begin, begin);
    },
    stop() {
      cancelAnimationFrame(animation);
      cleanup.abort();
      disposeScene(scene);
      renderer.dispose();
    },
  };

  function fitToCanvas() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    if (clientWidth === stage.width && clientHeight === stage.height) return;
    stage.width = clientWidth;
    stage.height = clientHeight;
    stage.aspect = clientWidth / clientHeight;
    stage.isPortrait = stage.aspect < 1;
    camera.aspect = stage.aspect;
    camera.fov = stage.isPortrait ? FIELD_OF_VIEW.portrait : FIELD_OF_VIEW.landscape;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(isTouch ? MAX_PIXEL_RATIO.touch : MAX_PIXEL_RATIO.mouse, devicePixelRatio));
    renderer.setSize(clientWidth, clientHeight, false);
  }

  addEventListener(
    "pointermove",
    (event) => {
      const bounds = canvas.getBoundingClientRect();
      stage.pointer.x = clamp(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -1, 1);
      stage.pointer.y = clamp(((event.clientY - bounds.top) / bounds.height) * 2 - 1, -1, 1);
    },
    { signal: cleanup.signal },
  );

  return stage;
}

/** Frees what the graphics card holds for everything below an object. */
export function disposeScene(root: THREE.Object3D) {
  root.traverse((item) => {
    if (!(item instanceof THREE.Mesh || item instanceof THREE.Points)) return;
    item.geometry.dispose();
    const materials: THREE.Material[] = [item.material].flat();
    for (const material of materials) {
      if ("map" in material && material.map instanceof THREE.Texture) material.map.dispose();
      material.dispose();
    }
  });
}
