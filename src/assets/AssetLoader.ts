import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export type AssetCache = Map<string, THREE.Group | null>;
export type AssetProgress = (done: number, total: number) => void;

/**
 * Loads every GLB up front. A failed file is cached as null so the model
 * factory can substitute a coloured box for just that file.
 */
export async function loadAssets(
  paths: Record<string, string>,
  onProgress: AssetProgress,
): Promise<AssetCache> {
  const loader = new GLTFLoader();
  const cache: AssetCache = new Map();
  const entries = Object.entries(paths);
  let done = 0;

  await Promise.all(
    entries.map(async ([key, path]) => {
      try {
        const gltf = await loader.loadAsync(encodeURI(path));
        cache.set(key, gltf.scene);
      } catch (error) {
        console.warn('[過咩路] GLB failed, using fallback box:', key, (error as Error)?.message);
        cache.set(key, null);
      }
      done++;
      onProgress(done, entries.length);
    }),
  );

  return cache;
}
