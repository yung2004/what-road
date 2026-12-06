import { clamp } from '../core/math';
import { gameConfig } from '../config/game';

/** Run difficulty from score, clamped to 0..1. Pure and testable. */
export function difficultyFor(score: number, max = gameConfig.scoring.maxDifficultyScore): number {
  return clamp(score / max, 0, 1);
}
