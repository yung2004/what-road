export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

export const rand = (min: number, max: number): number => min + Math.random() * (max - min);

export const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

export const damp = (current: number, target: number, k: number, dt: number): number =>
  current + (target - current) * (1 - Math.exp(-k * dt));

export const rowFromZ = (z: number, tile: number): number => Math.round(z / tile);

export const zFromRow = (row: number, tile: number): number => row * tile;

export const distance2 = (ax: number, az: number, bx: number, bz: number): number => {
  const dx = ax - bx;
  const dz = az - bz;
  return dx * dx + dz * dz;
};
