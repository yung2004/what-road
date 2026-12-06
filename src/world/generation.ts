import type { GameConfig } from '../config/game';
import type { Rng } from '../core/rng';
import type { LaneType } from '../core/types';

/** Weighted pick for a whole band, with a forced breather after danger. */
export function chooseBandType(
  rng: Rng,
  difficulty: number,
  dangerStreak: number,
  cfg: GameConfig,
): LaneType {
  const gen = cfg.generation;
  if (dangerStreak >= gen.dangerStreakLimit) return 'grass';

  const weights = gen.weights;
  const table: Array<[LaneType, number]> = [
    ['road', weights.road.base + weights.road.perDifficulty * difficulty],
    ['water', weights.water.base + weights.water.perDifficulty * difficulty],
    ['rail', weights.rail.base + weights.rail.perDifficulty * difficulty],
    ['grass', weights.grass.base + weights.grass.perDifficulty * difficulty],
  ];
  let total = 0;
  for (const [, weight] of table) total += weight;
  let roll = rng.next() * total;
  for (const [type, weight] of table) {
    roll -= weight;
    if (roll <= 0) return type;
  }
  return 'road';
}

/** The first rows are forced to safe bands so a run never opens with water or rails. */
export function applyEarlyRule(rng: Rng, type: LaneType, genRow: number, cfg: GameConfig): LaneType {
  const early = cfg.generation.early;
  if (genRow > early.roadUntilRow) {
    return rng.next() < early.grassChance ? 'grass' : 'road';
  }
  if (genRow > early.mixedUntilRow && (type === 'rail' || type === 'water')) {
    return rng.next() < early.safeChance ? 'grass' : 'road';
  }
  return type;
}

/** Number of identical lanes in one band, capped by config. */
export function bandLength(rng: Rng, type: LaneType, difficulty: number, cfg: GameConfig): number {
  const band = cfg.generation.band;
  let n = 1;
  if (type === 'road') {
    n = 1 + Math.floor(rng.next() * (band.roadBase + difficulty * band.roadPerDifficulty));
  } else if (type === 'water') {
    n =
      1 +
      (rng.next() < band.waterExtraChance + difficulty * band.waterExtraPerDifficulty ? 1 : 0) +
      (difficulty > band.waterThirdDifficulty && rng.next() < band.waterThirdChance ? 1 : 0);
  } else if (type === 'rail') {
    n = 1 + (difficulty > band.railExtraDifficulty && rng.next() < band.railExtraChance ? 1 : 0);
  } else {
    n = 1 + (rng.next() < band.grassExtraChance ? 1 : 0);
  }
  return Math.min(n, cfg.generation.maxBandLength);
}
