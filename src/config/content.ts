import type { PetId, ThemeId } from '../core/types';

export interface PetDef {
  id: PetId;
  name: string;
  emoji: string;
  /** Optional visual theme for runs with this pet. Defaults to `day`. */
  theme?: ThemeId;
}

export const PETS: readonly PetDef[] = [
  { id: 'fox', name: 'Fox', emoji: '🦊' },
  { id: 'cat', name: 'Cat', emoji: '🐱' },
  { id: 'panda', name: 'Panda', emoji: '🐼' },
  { id: 'pig', name: 'Pig', emoji: '🐷' },
  { id: 'koala', name: 'Koala', emoji: '🐨' },
  { id: 'polar', name: 'Polar', emoji: '🐻‍❄️', theme: 'snow' },
];

/** Visual theme for a run. Unknown pets fall back to the default day theme. */
export function themeForPet(petId: PetId): ThemeId {
  return PETS.find((pet) => pet.id === petId)?.theme ?? 'day';
}

export const CAR_KEYS = [
  'sedan',
  'sedan-sports',
  'suv',
  'taxi',
  'van',
  'truck',
  'police',
  'hatchback-sports',
  'race',
  'delivery',
] as const;

export const TRAIN_KEYS = [
  'train-locomotive-a',
  'train-locomotive-b',
  'train-locomotive-c',
] as const;

export const CARRIAGE_KEYS = [
  'train-carriage-box',
  'train-carriage-container-blue',
  'train-carriage-container-green',
  'train-carriage-container-red',
  'train-carriage-coal',
  'train-carriage-tank',
  'train-carriage-lumber',
  'train-carriage-wood',
] as const;

const PETS_DIR = 'assets/kenney_cube-pets/Models/GLB format';
const CARS_DIR = 'assets/kenney_car-kit/Models/GLB format';
const TRAINS_DIR = 'assets/kenney_train-kit/Models/GLB format';

/** Asset cache keys are `category:name`, matching IModelFactory.create(). */
export function buildAssetManifest(): Record<string, string> {
  const paths: Record<string, string> = {};
  for (const pet of PETS) paths[`pet:${pet.id}`] = `${PETS_DIR}/animal-${pet.id}.glb`;
  for (const car of CAR_KEYS) paths[`car:${car}`] = `${CARS_DIR}/${car}.glb`;
  for (const train of TRAIN_KEYS) paths[`train:${train}`] = `${TRAINS_DIR}/${train}.glb`;
  for (const carriage of CARRIAGE_KEYS) paths[`carriage:${carriage}`] = `${TRAINS_DIR}/${carriage}.glb`;
  paths['rail:straight'] = `${TRAINS_DIR}/railroad-rail-straight.glb`;
  return paths;
}
