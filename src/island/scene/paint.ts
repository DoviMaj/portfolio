import * as THREE from "three";

// Drawing on a flat canvas, which then becomes a sign or a screen in the scene.

export type Brush = CanvasRenderingContext2D;

const TEXTURE_SHARPNESS = 8;

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const brush = canvas.getContext("2d");
  if (!brush) throw new Error("This browser can't draw on a canvas");
  return { canvas, brush };
}

export function canvasTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = TEXTURE_SHARPNESS;
  return texture;
}

export function paintBox(
  brush: Brush,
  color: string,
  x: number,
  y: number,
  width: number,
  height: number,
  corner: number,
) {
  brush.fillStyle = color;
  brush.beginPath();
  brush.roundRect(x, y, width, height, corner);
  brush.fill();
}

export function paintText(brush: Brush, text: string, x: number, y: number, size: number, color: string) {
  brush.fillStyle = color;
  brush.font = `700 ${size}px "Hanken Grotesk", system-ui, sans-serif`;
  brush.fillText(text, x, y);
}

export interface SignStyle {
  background: string;
  color: string;
  font: string;
}

const SIGN_PIXELS = 512;

export function textSign(text: string, width: number, height: number, style: SignStyle) {
  const { canvas, brush } = createCanvas(SIGN_PIXELS, Math.round((height * SIGN_PIXELS) / width));
  brush.fillStyle = style.background;
  brush.fillRect(0, 0, canvas.width, canvas.height);
  brush.fillStyle = style.color;
  brush.font = style.font;
  brush.textAlign = "center";
  brush.textBaseline = "middle";
  brush.fillText(text, canvas.width / 2, canvas.height * 0.54);
  const material = new THREE.MeshBasicMaterial({ map: canvasTexture(canvas), toneMapped: false });
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
}
