import * as THREE from 'three';
import { visualConfig, type SkyConfig } from '../config/visuals';

/** Vertical sky gradient used as the scene background. */
export function createSkyTexture(sky: SkyConfig = visualConfig.sky): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0.0, sky.top);
  gradient.addColorStop(0.42, sky.middle);
  gradient.addColorStop(0.72, sky.lower);
  gradient.addColorStop(1.0, sky.bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 16, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX: number,
  repeatY: number,
  maxAniso: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAniso;
  return texture;
}

export function createGrassTexture(maxAniso: number): THREE.CanvasTexture {
  return createCanvasTexture(
    128,
    128,
    (g, w, h) => {
      g.fillStyle = '#6bbf47';
      g.fillRect(0, 0, w, h);
      const shades = ['#62b440', '#74c952', '#5aa93b', '#7fd05c', '#69bb45'];
      for (let i = 0; i < 900; i++) {
        g.fillStyle = shades[(Math.random() * shades.length) | 0];
        const s = 1 + Math.random() * 3;
        g.fillRect(Math.random() * w, Math.random() * h, s, s);
      }
      g.globalAlpha = 0.09;
      g.fillStyle = '#2f6d24';
      for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 8);
      g.globalAlpha = 1;
    },
    14,
    1,
    maxAniso,
  );
}

export function createSnowTexture(maxAniso: number): THREE.CanvasTexture {
  return createCanvasTexture(
    128,
    128,
    (g, w, h) => {
      g.fillStyle = '#eef4fa';
      g.fillRect(0, 0, w, h);
      const shades = ['#e3edf7', '#f7fbff', '#dce9f4', '#ffffff'];
      for (let i = 0; i < 700; i++) {
        g.fillStyle = shades[(Math.random() * shades.length) | 0];
        const s = 1 + Math.random() * 3;
        g.fillRect(Math.random() * w, Math.random() * h, s, s);
      }
      g.globalAlpha = 0.16;
      g.strokeStyle = '#c9dcec';
      g.lineWidth = 2;
      for (let y = 8; y < h; y += 28) {
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y - 6, w * 0.7, y + 6, w, y);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    14,
    1,
    maxAniso,
  );
}

export function createRoadTexture(maxAniso: number): THREE.CanvasTexture {
  return createCanvasTexture(
    128,
    128,
    (g, w, h) => {
      g.fillStyle = '#4b5059';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) {
        const v = 55 + Math.random() * 35;
        g.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
        const s = 1 + Math.random() * 2.5;
        g.fillRect(Math.random() * w, Math.random() * h, s, s);
      }
      // Dashed centre line; the plane is laid flat, so this runs along X.
      g.fillStyle = '#f4e6b8';
      for (let x = 6; x < w; x += 34) g.fillRect(x, h / 2 - 3, 18, 6);
      g.globalAlpha = 0.16;
      g.fillStyle = '#20242a';
      g.fillRect(0, 0, w, 3);
      g.fillRect(0, h - 3, w, 3);
      g.globalAlpha = 1;
    },
    16,
    1,
    maxAniso,
  );
}

export function createWaterTexture(maxAniso: number): THREE.CanvasTexture {
  return createCanvasTexture(
    128,
    128,
    (g, w, h) => {
      const gradient = g.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(0, '#3ea9dc');
      gradient.addColorStop(1, '#2f8fc6');
      g.fillStyle = gradient;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(220,248,255,.5)';
      g.lineWidth = 2;
      for (let k = 0; k < 7; k++) {
        const y = 10 + k * 18;
        g.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const yy = y + Math.sin((x / w) * Math.PI * 2 + k) * 3.5;
          if (x === 0) g.moveTo(x, yy);
          else g.lineTo(x, yy);
        }
        g.stroke();
      }
    },
    10,
    1,
    maxAniso,
  );
}

export function createGravelTexture(maxAniso: number): THREE.CanvasTexture {
  return createCanvasTexture(
    128,
    128,
    (g, w, h) => {
      g.fillStyle = '#6f6c66';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        const v = 70 + Math.random() * 70;
        g.fillStyle = `rgb(${v},${v - 3},${v - 8})`;
        const s = 1 + Math.random() * 3;
        g.fillRect(Math.random() * w, Math.random() * h, s, s);
      }
      g.globalAlpha = 0.25;
      g.fillStyle = '#3b3833';
      g.fillRect(0, 0, w, 4);
      g.fillRect(0, h - 4, w, 4);
      g.globalAlpha = 1;
    },
    18,
    1,
    maxAniso,
  );
}

/** Soft round flake sprite used by the snowfall Points cloud. */
export function createSnowflakeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const g = canvas.getContext('2d')!;
  const gradient = g.createRadialGradient(16, 16, 1, 16, 16, 15);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.55, 'rgba(238,247,255,0.85)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gradient;
  g.fillRect(0, 0, 32, 32);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Red circular warning sprite texture. */
export function createWarningTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d')!;
  g.beginPath();
  g.arc(64, 64, 56, 0, Math.PI * 2);
  g.fillStyle = '#ff3b30';
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = '#fff';
  g.stroke();
  g.fillStyle = '#fff';
  g.font = '900 78px Trebuchet MS, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('!', 64, 68);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
